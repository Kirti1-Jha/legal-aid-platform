package com.legalaid.case_tracking_service.repository;

import com.legalaid.case_tracking_service.model.Case;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CaseRepository extends JpaRepository<Case, Long> {
    List<Case> findByCitizenEmail(String citizenEmail);
    List<Case> findByStatus(Case.CaseStatus status);
    List<Case> findByCategory(String Category);
}
