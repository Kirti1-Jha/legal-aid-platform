package com.legalaid.translation_service.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TranslationResponse {

    private String originalText;
    private String translatedText;
    private String detectedLanguage;
    private String targetLanguage;

    private boolean fromCache;  //came from redis or freshly translated
}
