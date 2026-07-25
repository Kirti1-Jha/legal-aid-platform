package com.legalaid.document_upload_service.controller;

import com.legalaid.document_upload_service.client.PythonAIServiceClient;
import com.legalaid.document_upload_service.client.ResourceMatchingClient;
import com.legalaid.document_upload_service.client.TranslationServiceClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    @Autowired
    private PythonAIServiceClient pythonAIServiceClient;

    @Autowired
    private TranslationServiceClient translationServiceClient;

    @Autowired
    private ResourceMatchingClient resourceMatchingClient;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "targetLanguage", defaultValue = "en") String targetLanguage) {

        // Step 1: Python AI → OCR + NLP + Classification
        Map<String, Object> aiResult = pythonAIServiceClient.processDocument(file);
        String category = (String) aiResult.get("category");

        // Step 2: Resource Matching → Helpline + Laws + Action Steps
        Map<String, Object> resources = resourceMatchingClient.matchResource(category);
        aiResult.put("legal_resources", resources);

        // Step 3: Translation (agar English nahi manga)
        if (!targetLanguage.equals("en")) {
            translateResult(aiResult, category, resources, targetLanguage);
        }

        return ResponseEntity.ok(aiResult);
    }

    // Used by the "Describe My Problem" flow (typed or spoken text, no file
    // involved). Reuses the exact same classify → match → translate
    // pipeline as /upload so both entry points produce an identical result
    // shape for ResultPage to render.
    @PostMapping("/analyze-text")
    public ResponseEntity<Map<String, Object>> analyzeText(
            @RequestBody Map<String, String> body) {

        String text = body.get("text");
        String targetLanguage = body.getOrDefault("targetLanguage", "en");

        // Step 1: Python AI → Classification (no OCR needed, text is already here)
        Map<String, String> classifyRequest = new HashMap<>();
        classifyRequest.put("text", text);
        Map<String, Object> classifyResult = pythonAIServiceClient.classifyText(classifyRequest);
        String category = (String) classifyResult.get("category");

        Map<String, Object> aiResult = new HashMap<>();
        aiResult.put("extracted_text", text);
        aiResult.put("category", category);
        aiResult.put("confidence", classifyResult.get("confidence"));

        // Step 2: Resource Matching → Helpline + Laws + Action Steps
        Map<String, Object> resources = resourceMatchingClient.matchResource(category);
        aiResult.put("legal_resources", resources);

        // Step 3: Translation (agar English nahi manga)
        if (!targetLanguage.equals("en")) {
            translateResult(aiResult, category, resources, targetLanguage);
        }

        return ResponseEntity.ok(aiResult);
    }

    // Shared by both /upload and /analyze-text: translates the extracted
    // text, category label, and resource description into targetLanguage.
    private void translateResult(Map<String, Object> aiResult, String category,
                                  Map<String, Object> resources, String targetLanguage) {
        String extractedText = (String) aiResult.get("extracted_text");

        Map<String, String> textRequest = new HashMap<>();
        textRequest.put("text", extractedText);
        textRequest.put("sourceLanguage", "en");
        textRequest.put("targetLanguage", targetLanguage);
        Map<String, Object> textTranslated = translationServiceClient.translate(textRequest);
        aiResult.put("extracted_text_translated", textTranslated.get("translatedText"));

        Map<String, String> categoryRequest = new HashMap<>();
        categoryRequest.put("text", category);
        categoryRequest.put("sourceLanguage", "en");
        categoryRequest.put("targetLanguage", targetLanguage);
        Map<String, Object> categoryTranslated = translationServiceClient.translate(categoryRequest);
        aiResult.put("category_translated", categoryTranslated.get("translatedText"));

        Map<String, String> descRequest = new HashMap<>();
        descRequest.put("text", (String) resources.get("description"));
        descRequest.put("sourceLanguage", "en");
        descRequest.put("targetLanguage", targetLanguage);
        Map<String, Object> descTranslated = translationServiceClient.translate(descRequest);
        aiResult.put("description_translated", descTranslated.get("translatedText"));

        aiResult.put("language", targetLanguage);
    }
}