package com.legalaid.resource_matching_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LegalResource {
    private String category;
    private String organizationName;
    private String helplineNumber;
    private String relevantLaw;
    private List<String> actionSteps;
    private String description;
}
