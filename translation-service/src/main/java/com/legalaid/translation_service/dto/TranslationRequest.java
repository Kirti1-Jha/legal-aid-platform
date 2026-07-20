package com.legalaid.translation_service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TranslationRequest {

    @NotBlank(message="Text cannot be empty")
    private String text;

    // "hi" = Hindi, "en" = English, "ta" = Tamil, "bn" = Bengali
    private String sourceLanguage;  // can be null as well  → it will autodetect

    @NotBlank(message = "Target language required")
    private String targetLanguage;

}
