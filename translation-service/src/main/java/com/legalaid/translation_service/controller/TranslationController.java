package com.legalaid.translation_service.controller;


import com.legalaid.translation_service.dto.TranslationRequest;
import com.legalaid.translation_service.dto.TranslationResponse;
import com.legalaid.translation_service.service.TranslationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/translation")
@RequiredArgsConstructor
public class TranslationController {
    private final TranslationService translationService;

    //Post / api/translation/translate - to translate text
    @PostMapping("/translate")
    public ResponseEntity<TranslationResponse> translate(
    @Valid @RequestBody TranslationRequest request) {
       TranslationResponse response = translationService.translate(request);
       return ResponseEntity.ok(response);
    }

    //Post / api/translation/detect - to detect language
    @PostMapping("/detect")
    public ResponseEntity<Map<String, String>> detectLanguage(
            @RequestBody Map<String, String> body){
        String text = body.get("text");
        String language = translationService.detectLanguage(text);
        return ResponseEntity.ok(Map.of("language", language));



        }
        //Get/api/translation/health ->to check service is running
        @GetMapping("/health")
        public ResponseEntity<Map<String, String>> health(){
            return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "translation-service"
            ));
    }
}

