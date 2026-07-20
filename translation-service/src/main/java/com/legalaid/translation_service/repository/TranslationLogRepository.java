package com.legalaid.translation_service.repository;

import com.legalaid.translation_service.model.TranslationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TranslationLogRepository
        extends JpaRepository<TranslationLog, Long> {
    // JpaRepository se save, findAll, findById sab free milta hai!
    // Jaise library card se sab books access milti hain
}