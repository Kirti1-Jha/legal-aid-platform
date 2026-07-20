package com.legalaid.case_tracking_service.controller;

import com.legalaid.case_tracking_service.model.Case;
import com.legalaid.case_tracking_service.service.CaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cases")
public class CaseController {
    @Autowired
    private CaseService caseService;

    //Post api will create cases
    @PostMapping("/create")
    public ResponseEntity<Case> createCase(
            @RequestBody Map<String, String> body){
        Case newCase = caseService.createCase(
                body.get("citizenEmail"),
                body.get("category"),
                body.get("description")
        );
        return ResponseEntity.ok(newCase);
    }

    //Get api used so that citizens can see their cases
    @GetMapping("/citizen/{email}")
    public ResponseEntity<List<Case>> getCasesByEmail(@PathVariable String email){
        return ResponseEntity.ok(caseService.getCasesByEmail(email));
    }

    //Get api to see single case detail
    @GetMapping("/{id}")
    public ResponseEntity<Case> getCaseById(@PathVariable Long id){
        return ResponseEntity.ok(caseService.getCaseById(id));
    }

    //PUT api to update lawyer/admin status
    @PutMapping("/{id}/status")
    public ResponseEntity<Case> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body){

        Case.CaseStatus newStatus= Case.CaseStatus.valueOf(body.get("status"));
        String lawyerNotes = body.get("lawyerNotes");

        return ResponseEntity.ok(
                caseService.updateCaseStatus(id, newStatus, lawyerNotes)
        );
    }

    //Get api for Admin dashboard
    @GetMapping("/open")
    public ResponseEntity<List<Case>> getOpenCases(){
        return ResponseEntity.ok(caseService.getOpenCases());
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String , String>>health(){
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "case-tracking-service"
        ));
    }


}
