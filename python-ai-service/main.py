from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import pytesseract
import fitz  # PyMuPDF
import io
import spacy
from pydantic import BaseModel
import re
 
app = FastAPI(title="Legal Aid - Python AI Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 
import os
 
# In Docker/Linux, tesseract-ocr (installed via apt) is already on PATH,
# so pytesseract finds it automatically — no config needed.
# For local Windows development, set the TESSERACT_CMD environment variable
# to your local install path instead of hardcoding it here, e.g.:
#   set TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
_tesseract_cmd = os.environ.get("TESSERACT_CMD")
if _tesseract_cmd:
    pytesseract.pytesseract.tesseract_cmd = _tesseract_cmd
 
#Load spacy model once when server starts(not on every request )
nlp = spacy.load("en_core_web_sm")
 
@app.get("/")
def home():
    return {"message": "Python AI Service is running!"}
 
 
@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "python-ai-service"}
 
 
def extract_text_from_image(image_bytes: bytes) -> str:
    image = Image.open(io.BytesIO(image_bytes))
    return pytesseract.image_to_string(image)
 
 
def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    text = ""
    pdf_document = fitz.open(stream=pdf_bytes, filetype="pdf")
    for page in pdf_document:
        text += page.get_text()
    pdf_document.close()
    return text
 
 
@app.post("/api/ocr/extract")
async def extract_text(file: UploadFile = File(...)):
    file_bytes = await file.read()
 
    if file.content_type.startswith("image/"):
        extracted_text = extract_text_from_image(file_bytes)
        file_type = "image"
 
    elif file.content_type == "application/pdf":
        extracted_text = extract_text_from_pdf(file_bytes)
        file_type = "pdf"
 
    else:
        raise HTTPException(status_code=400, detail="Only image or PDF files supported")
 
    return {
        "filename": file.filename,
        "file_type": file_type,
        "extracted_text": extracted_text.strip()
    }
 
class TextInput(BaseModel):
    text:str
 
def extract_money_amounts(text:str):
    """Custom logic for Indian currency formats"""
    pattern = r'(?:Rs\.?|₹|INR)\s?[\d,]+(?:\.\d+)?'
    matches = re.findall(pattern,text)
    return matches
 
@app.post("/api/nlp/entities")
def extract_entities(input: TextInput):
    doc =nlp(input.text)
 
    entities = []
    for ent in doc.ents:
        # Skip if spaCy wrongly labeled a number as DATE 
        # when it looks like money
        if ent.label_ == "DATE" and ent.text.replace(",", "").isdigit():
            continue
        entities.append({
            "text": ent.text,
            "label": ent.label_,
            "explanation": spacy.explain(ent.label_)
        })
 
    # Added custom money detection
    money_amounts = extract_money_amounts(input.text)
    for amount in money_amounts:
        entities.append({
            "text": amount,
            "label": "MONEY",
            "explanation": "Monetary value (custom regex detection)"
        })
 
    return {
        "original text": input.text,
        "entities": entities
    }
 
LEGAL_CATEGORIES = {
    "Property": ["land", "property", "house", "plot", "deed", "tenant", "landlord", "rent", "eviction", "possession"],
    "Labour": ["salary", "wages", "employer", "termination", "workplace", "labour", "employment", "fired", "harassment at work"],
    "Cyber": ["online", "internet", "fraud", "hacking", "cyber", "phishing", "otp", "bank account hacked", "social media"],
    "Family": ["divorce", "marriage", "custody", "alimony", "dowry", "maintenance"],
    "Criminal": ["theft", "assault", "murder", "fir", "police", "arrest", "robbery", "kidnapping"],
    "Consumer": ["refund", "defective product", "warranty", "consumer", "service deficiency", "overcharged"],
    "Women Safety": [
        "harassment", "domestic violence", "rape", "assault",
        "dowry", "stalking", "eve teasing", "acid attack",
        "women", "mahila", "wife", "sexual harassment"
    ],
    "Child Safety": [
        "child", "minor", "abuse", "child labour", "school",
        "pocso", "kidnap", "trafficking", "orphan",
        "juvenile", "bachcha", "child marriage"
    ],
}
 
 
def classify_text(text: str):
    text_lower = text.lower()
    scores = {}
 
    for category, keywords in LEGAL_CATEGORIES.items():
        match_count = sum(1 for keyword in keywords if keyword in text_lower)
        if match_count > 0:
            scores[category] = match_count
 
    if not scores:
        return {"category": "Unclassified", "confidence": 0.0}
 
    best_category = max(scores, key=scores.get)
    total_matches = sum(scores.values())
    confidence = round(scores[best_category] / total_matches, 2)
 
    return {"category": best_category, "confidence": confidence}
 
 
@app.post("/api/classify")
def classify(input: TextInput):
    result = classify_text(input.text)
    return {
        "text": input.text,
        "category": result["category"],
        "confidence": result["confidence"]
    }
 
@app.post("/api/ocr/process")
async def process_document(file: UploadFile = File(...)):
    file_bytes = await file.read()
 
    # Step 1: Extract text (OCR or PDF)
    if file.content_type.startswith("image/"):
        extracted_text = extract_text_from_image(file_bytes)
        file_type = "image"
    elif file.content_type == "application/pdf":
        extracted_text = extract_text_from_pdf(file_bytes)
        file_type = "pdf"
    else:
        raise HTTPException(status_code=400, detail="Only image or PDF files supported")
 
    extracted_text = extracted_text.strip()
 
    # Step 2: NLP entity extraction
    doc = nlp(extracted_text)
    entities = []
    for ent in doc.ents:
        if ent.label_ == "DATE" and ent.text.replace(",", "").isdigit():
            continue
        entities.append({
            "text": ent.text,
            "label": ent.label_,
            "explanation": spacy.explain(ent.label_)
        })
 
    money_amounts = extract_money_amounts(extracted_text)
    for amount in money_amounts:
        entities.append({
            "text": amount,
            "label": "MONEY",
            "explanation": "Monetary value (custom regex detection)"
        })
 
    # Step 3: Classification
    classification = classify_text(extracted_text)
 
    # Final combined response — this is what Java service will receive
    return {
        "filename": file.filename,
        "file_type": file_type,
        "extracted_text": extracted_text,
        "entities": entities,
        "category": classification["category"],
        "confidence": classification["confidence"]
    }
