package com.legalaid.resource_matching_service.controller;

import com.legalaid.resource_matching_service.model.LegalResource;
import com.legalaid.resource_matching_service.service.ResourceMatchingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    @Autowired
    private ResourceMatchingService resourceMatchingService;

    @GetMapping("/match")
    public ResponseEntity<LegalResource> matchResource(
            @RequestParam String category) {
        LegalResource resource = resourceMatchingService.getResourceByCategory(category);
        return ResponseEntity.ok(resource);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Resource Matching Service is running!");
    }
}