\# ⚖️ Multilingual Legal Aid Platform



A platform that helps rural Indian citizens understand their legal documents — in their own language.



Most people in rural India can't afford lawyers. When they receive a legal notice, FIR copy, or land deed, they have no idea what it means or what to do next. This platform changes that.



Upload a document → get it explained in Hindi/Bengali/English → with exact helpline numbers and next steps.



\---



\## How It Works

You upload a photo of your legal document

↓

OCR extracts the text (even handwritten notices)

↓

AI classifies the issue — Property? Cyber fraud? Domestic violence?

↓

Platform finds the right helpline, relevant law, action steps

↓

Everything translated back in your language



\---





\## Tech Stack

Backend     → Spring Boot 3.x (5 services) + FastAPI Python (AI service)

Frontend    → React + Vite + Tailwind CSS

Database    → MySQL (per service) + Redis (cache)

AI/ML       → Tesseract OCR + spaCy + scikit-learn

Translation → LibreTranslate (self-hosted)

Security    → JWT + BCrypt + Spring Security

Infra       → Docker Compose (one command startup)



\---



\## Run It Locally



```bash

\# Start everything

docker-compose up -d



\# Frontend

cd legal-aid-frontend

npm install \&\& npm run dev



\# Visit

http://localhost:5173



