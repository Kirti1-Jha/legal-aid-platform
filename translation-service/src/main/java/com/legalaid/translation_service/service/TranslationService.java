package com.legalaid.translation_service.service;

import com.legalaid.translation_service.dto.TranslationRequest;
import com.legalaid.translation_service.dto.TranslationResponse;
import com.legalaid.translation_service.model.TranslationLog;
import com.legalaid.translation_service.repository.TranslationLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@Service
@Slf4j  // to use log.info()
@RequiredArgsConstructor  // Lombok → constructor injection automatic
public class TranslationService {

    private final TranslationLogRepository translationLogRepository;
    private final RedisTemplate<String, String> redisTemplate;
    private final RestTemplate restTemplate;

    // LibreTranslate ka URL - application.properties se aayega
    @org.springframework.beans.factory.annotation.Value("${libre.translate.url}")
    private String libreTranslateUrl;

    // MAIN METHOD - Text translate karo

    public TranslationResponse translate(TranslationRequest request) {

        // Step 1: Cache check karo pehle
        // Key banao jaise: "hi_en_मुझे मदद चाहिए"
        String cacheKey = request.getSourceLanguage() + "_"
                + request.getTargetLanguage() + "_"
                + request.getText();

        String cachedTranslation = redisTemplate.opsForValue().get(cacheKey);

        if (cachedTranslation != null) {
            // Cache mein mila! Seedha return karo
            log.info("Cache hit for: {}", request.getText());
            return TranslationResponse.builder()
                    .originalText(request.getText())
                    .translatedText(cachedTranslation)
                    .detectedLanguage(request.getSourceLanguage())
                    .targetLanguage(request.getTargetLanguage())
                    .fromCache(true)  // haan, cache se aaya
                    .build();
        }

        // Step 2: Cache mein nahi mila → LibreTranslate API call karo
        log.info("Cache miss - calling LibreTranslate for: {}", request.getText());
        String translatedText = callLibreTranslate(
                request.getText(),
                request.getSourceLanguage(),
                request.getTargetLanguage()
        );

        // Step 3: Result Redis mein save karo future ke liye
        redisTemplate.opsForValue().set(cacheKey, translatedText);

        // Step 4: Database mein log karo
        saveLog(request, translatedText);

        // Step 5: return Response
        return TranslationResponse.builder()
                .originalText(request.getText())
                .translatedText(translatedText)
                .detectedLanguage(request.getSourceLanguage())
                .targetLanguage(request.getTargetLanguage())
                .fromCache(false)  // nahi, fresh translate hua
                .build();
    }

    // DETECT LANGUAGE

    public String detectLanguage(String text) {
        try {
            String url = libreTranslateUrl + "/detect";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, String> body = new HashMap<>();
            body.put("q", text);

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<List> response = restTemplate.exchange(
                    url, HttpMethod.POST, entity, List.class
            );

            // Response aata hai: [{language: "hi", confidence: 0.95}]
            if (response.getBody() != null && !response.getBody().isEmpty()) {
                Map<String, Object> result =
                        (Map<String, Object>) response.getBody().get(0);
                return (String) result.get("language");
            }
        } catch (Exception e) {
            log.error("Language detection failed: {}", e.getMessage());
        }
        return "en"; // default English
    }

    // LibreTranslate calls API
    private String callLibreTranslate(String text, String source, String target) {
        try {
            String url = libreTranslateUrl + "/translate";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Request body
            Map<String, String> body = new HashMap<>();
            body.put("q", text);           // text to be translated
            body.put("source", source != null ? source : "auto"); // "hi", "ta", "auto"
            body.put("target", target);    // "en"
            body.put("format", "text");

            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.exchange(
                    url, HttpMethod.POST, entity, Map.class
            );

            if (response.getBody() != null) {
                return (String) response.getBody().get("translatedText");
            }
        } catch (Exception e) {
            log.error("LibreTranslate API failed: {}", e.getMessage());
            // If API fails return original text
            return text;
        }
        return text;
    }

    // Save inside Database

    private void saveLog(TranslationRequest request, String translatedText) {
        TranslationLog log_entry = new TranslationLog();
        log_entry.setOriginalText(request.getText());
        log_entry.setTranslatedText(translatedText);
        log_entry.setSourceLanguage(request.getSourceLanguage());
        log_entry.setTargetLanguage(request.getTargetLanguage());
        translationLogRepository.save(log_entry);
    }
}