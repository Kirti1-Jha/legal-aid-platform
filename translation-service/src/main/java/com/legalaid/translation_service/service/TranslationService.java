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

        // LibreTranslate/Argos has no trained model for several Indian
        // languages (Marathi, Gujarati, Tamil, Kannada, Odia, Punjabi,
        // Telugu) and silently returns the original text unchanged in that
        // case (HTTP 200, no error). Detect that and fall back to MyMemory
        // (free, no API key needed) so those languages still get a real
        // translation instead of the English text coming back untouched.
        boolean unchanged = translatedText != null
                && translatedText.trim().equalsIgnoreCase(request.getText().trim());
        boolean sameLanguage = request.getSourceLanguage() != null
                && request.getSourceLanguage().equalsIgnoreCase(request.getTargetLanguage());

        if (unchanged && !sameLanguage) {
            log.info("LibreTranslate returned unchanged text - trying MyMemory fallback for {} -> {}",
                    request.getSourceLanguage(), request.getTargetLanguage());
            String fallbackText = callMyMemory(
                    request.getText(),
                    request.getSourceLanguage(),
                    request.getTargetLanguage()
            );
            if (fallbackText != null && !fallbackText.trim().isEmpty()
                    && !fallbackText.trim().equalsIgnoreCase(request.getText().trim())) {
                translatedText = fallbackText.trim();
            }
        }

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

    // MyMemory fallback -- free, no API key required. Covers languages
    // LibreTranslate/Argos has no model for (Marathi, Gujarati, Tamil,
    // Kannada, Odia, Punjabi, Telugu). Anonymous requests are capped at
    // ~500 bytes each, so longer text is split into sentence-sized chunks
    // and stitched back together.
    private String callMyMemory(String text, String source, String target) {
        try {
            String[] sentences = text.split("(?<=[.!?\\n])\\s+");
            StringBuilder result = new StringBuilder();
            StringBuilder chunk = new StringBuilder();

            for (String sentence : sentences) {
                if (chunk.length() + sentence.length() > 450) {
                    result.append(translateChunk(chunk.toString().trim(), source, target)).append(" ");
                    chunk = new StringBuilder();
                }
                chunk.append(sentence).append(" ");
            }
            if (chunk.length() > 0) {
                result.append(translateChunk(chunk.toString().trim(), source, target));
            }
            return result.toString().trim();
        } catch (Exception e) {
            log.error("MyMemory API failed: {}", e.getMessage());
            return text;
        }
    }

    private String translateChunk(String text, String source, String target) {
        if (text.isEmpty()) return "";
        try {
            String encodedText = java.net.URLEncoder.encode(text, "UTF-8");
            String url = "https://api.mymemory.translated.net/get?q=" + encodedText
                    + "&langpair=" + source + "|" + target;

            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            if (response.getBody() != null) {
                Map<String, Object> responseData = (Map<String, Object>) response.getBody().get("responseData");
                if (responseData != null) {
                    String translated = (String) responseData.get("translatedText");
                    if (translated != null && !translated.isBlank()) {
                        return translated;
                    }
                }
            }
        } catch (Exception e) {
            log.error("MyMemory chunk translation failed: {}", e.getMessage());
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