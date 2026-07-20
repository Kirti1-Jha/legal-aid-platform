package com.legalaid.translation_service.model;

import jakarta.persistence.Entity;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name ="translation_logs")
public class TranslationLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")  //to store long text
    private String originalText;

    @Column(columnDefinition = "TEXT")
    private String translatedText;

    private  String sourceLanguage;
    private String targetLanguage;

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
