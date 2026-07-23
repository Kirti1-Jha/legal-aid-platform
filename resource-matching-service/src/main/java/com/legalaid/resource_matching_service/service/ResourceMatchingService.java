package com.legalaid.resource_matching_service.service;

import com.legalaid.resource_matching_service.model.LegalResource;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class ResourceMatchingService {

    private final Map<String, LegalResource> resourceMap = new HashMap<>();

    public ResourceMatchingService() {
        initializeResources();
    }

    private void initializeResources() {

        resourceMap.put("Property", new LegalResource(
        "Property",
        "National Legal Services Authority (NALSA) / District Legal Services Authority (DLSA)",
        "15100 (NALSA Toll Free)",
        "Transfer of Property Act, 1882 / Registration Act, 1908 / Indian Easements Act, 1882",
        List.of(
                "Keep copies of sale deed, rent agreement or property documents.",
                "Verify land ownership through the local Revenue Department.",
                "Attempt mediation before filing a court case if possible.",
                "Visit the nearest District Legal Services Authority (DLSA) for free legal aid.",
                "Approach the appropriate Civil Court if the dispute remains unresolved."
        ),
        "Free legal aid is available for eligible citizens in property-related disputes."
        ));

        resourceMap.put("Labour", new LegalResource(
        "Labour",
        "Ministry of Labour & Employment / State Labour Department",
        "14434 (e-Shram Helpdesk)",
        "Code on Wages, 2019 / Industrial Relations Code, 2020 / Occupational Safety, Health and Working Conditions Code, 2020",
        List.of(
                "Keep appointment letters, salary slips and attendance records safely.",
                "Try resolving the issue with your employer in writing.",
                "File a complaint with the Labour Commissioner.",
                "Seek free legal aid through DLSA if required.",
                "Approach the Labour Court or Industrial Tribunal if necessary."
        ),
        "Workers have legal protection regarding wages, unfair termination and workplace rights."
        ));

        resourceMap.put("Cyber", new LegalResource(
        "Cyber",
        "National Cyber Crime Reporting Portal",
        "1930",
        "Information Technology Act, 2000 / Bharatiya Nyaya Sanhita, 2023",
        List.of(
                "Call 1930 immediately if money has been fraudulently transferred.",
                "Report the incident at https://cybercrime.gov.in.",
                "Preserve screenshots, emails and transaction details.",
                "Inform your bank immediately.",
                "File an FIR if required."
        ),
        "Report cyber fraud immediately to improve the chances of recovering lost money."
        ));

        resourceMap.put("Family", new LegalResource(
        "Family",
        "Family Court / National Legal Services Authority (NALSA)",
        "15100",
        "Hindu Marriage Act, 1955 / Special Marriage Act, 1954 / Protection of Women from Domestic Violence Act, 2005",
        List.of(
                "Collect all relevant family documents.",
                "Seek mediation wherever appropriate.",
                "Visit the Family Court for legal proceedings.",
                "Contact DLSA for free legal aid.",
                "Call 181 immediately in domestic violence situations."
        ),
        "Family Courts and Legal Services Authorities provide assistance in family disputes."
        ));

        resourceMap.put("Criminal", new LegalResource(
        "Criminal",
        "Local Police / State Police",
        "112",
        "Bharatiya Nyaya Sanhita, 2023 / Bharatiya Nagarik Suraksha Sanhita, 2023",
        List.of(
                "Call 112 immediately during an emergency.",
                "Register an FIR at the nearest police station.",
                "Preserve evidence and witness details.",
                "Seek legal aid through DLSA if required.",
                "Consult an advocate regarding bail or court proceedings."
        ),
        "Immediate reporting and legal assistance help protect your rights."
        ));

        resourceMap.put("Consumer", new LegalResource(
        "Consumer",
        "National Consumer Helpline",
        "1915 (National Consumer Helpline)",
        "Consumer Protection Act, 2019",
        List.of(
                "Keep bills, invoices and warranty documents.",
                "Raise a complaint with the seller.",
                "Register a complaint through the National Consumer Helpline.",
                "Approach the Consumer Commission if required.",
                "Maintain copies of all communication."
        ),
        "Consumers are protected against defective products and unfair trade practices."
        ));

        resourceMap.put("Women Safety", new LegalResource(
        "Women Safety",
        "National Commission for Women (NCW)",
        "181 / 1091 / 112",
        "Protection of Women from Domestic Violence Act, 2005 / Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013 / Bharatiya Nyaya Sanhita, 2023",
        List.of(
                "Call 112 immediately if you are in danger.",
                "Call Women Helpline 181.",
                "Register an FIR.",
                "Visit the nearest One Stop Centre (Sakhi).",
                "Contact the National Commission for Women.",
                "Seek free legal aid through DLSA."
        ),
        "Women can access emergency protection, shelter, counselling and free legal assistance."
        ));

        resourceMap.put("Child Safety", new LegalResource(
        "Child Safety",
        "CHILDLINE / Child Welfare Committee",
        "1098",
        "POCSO Act, 2012 / Juvenile Justice (Care and Protection of Children) Act, 2015 / Child Labour (Prohibition and Regulation) Amendment Act, 2016",
        List.of(
                "Call CHILDLINE 1098 immediately.",
                "Report abuse to the police.",
                "Contact the Child Welfare Committee.",
                "Preserve evidence whenever possible.",
                "Seek free legal aid through DLSA."
        ),
        "Children have the right to immediate protection, rehabilitation and free legal assistance."
        ));
    }
    public LegalResource getResourceByCategory(String category) {
        return resourceMap.getOrDefault(category,
                new LegalResource(
                        category,
                        "National Legal Services Authority (NALSA)",
                        "15100 (Toll Free)",
                        "Constitution of India — Article 39A (Free Legal Aid)",
                        List.of(
                                "Call NALSA helpline at 15100",
                                "Visit nearest District Legal Services Authority",
                                "Apply for free legal aid"
                        ),
                        "Contact NALSA for free legal aid for your problem"
                ));
    }
}
