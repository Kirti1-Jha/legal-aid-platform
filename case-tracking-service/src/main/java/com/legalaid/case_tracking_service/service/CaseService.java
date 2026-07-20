package com.legalaid.case_tracking_service.service;

import com.legalaid.case_tracking_service.model.Case;
import com.legalaid.case_tracking_service.repository.CaseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CaseService {

    @Autowired
    private CaseRepository caseRepository;

    //File new case
    public Case createCase(String citizenEmail,String category, String description){
        Case newCase = new Case();
        newCase.setCitizenEmail(citizenEmail);
        newCase.setCategory(category);
        newCase.setDescription(description);
        return caseRepository.save(newCase);
    }

    //Open all cases of citizen
    public List<Case> getCasesByEmail(String email){
        return caseRepository.findByCitizenEmail(email);
    }

    //find single cases using ID
    public Case getCaseById(long id){
        return caseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Case not found with id "+ id));
    }

    //Update Case status
    public Case updateCaseStatus(Long id, Case.CaseStatus newStatus, String lawyerNotes){
        Case existingCase = getCaseById(id);
        existingCase.setStatus(newStatus);
        if (lawyerNotes != null && !lawyerNotes.isEmpty()) {
            existingCase.setLawyerNotes(lawyerNotes);
        }
        return caseRepository.save(existingCase);
    }

    // All open cases (Admin dashboard)
    public List<Case> getOpenCases() {
        return caseRepository.findByStatus(Case.CaseStatus.OPEN);
    }
}