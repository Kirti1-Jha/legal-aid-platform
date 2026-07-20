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
                "Maharashtra Legal Services Authority (MALSA)",
                "1516 (Toll Free)",
                "Maharashtra Rent Control Act, 1999 / Transfer of Property Act, 1882",
                List.of(
                        "Demand written notice from your landlord",
                        "Keep a copy of your rent agreement safe",
                        "Visit nearest District Legal Services Authority (DLSA)",
                        "Call 1516 for free legal aid",
                        "File a case in Rent Control Court if eviction is illegal"
                ),
                "You can get free legal aid for land or property related disputes"
        ));

        resourceMap.put("Labour", new LegalResource(
                "Labour",
                "Maharashtra Labour Department",
                "1800-233-0101 (Toll Free)",
                "Industrial Disputes Act, 1947 / Minimum Wages Act, 1948",
                List.of(
                        "Keep your salary slips and appointment letter safe",
                        "File a complaint at the Labour Commissioner office",
                        "Call 1800-233-0101 for Labour helpline assistance",
                        "File a case in Labour Court if wrongfully terminated",
                        "Contact your Trade Union if available at workplace"
                ),
                "Labour Department will help you with job or wage related issues"
        ));

        resourceMap.put("Cyber", new LegalResource(
                "Cyber",
                "Maharashtra Cyber Crime Cell",
                "1930 (Cyber Crime Helpline)",
                "Information Technology Act, 2000 / IT Amendment Act, 2008",
                List.of(
                        "Immediately call 1930 or file complaint at cybercrime.gov.in",
                        "Inform your bank immediately if financial fraud occurred",
                        "Save all screenshots and evidence",
                        "File FIR at nearest police station",
                        "Never share your password or OTP with anyone"
                ),
                "Call 1930 immediately in case of online fraud or cyber crime"
        ));

        resourceMap.put("Family", new LegalResource(
                "Family",
                "Family Court / Maharashtra Legal Services Authority",
                "1516 (Toll Free)",
                "Hindu Marriage Act, 1955 / Protection of Women from Domestic Violence Act, 2005",
                List.of(
                        "Visit nearest Family Court",
                        "Call police immediately (100) in case of domestic violence",
                        "Mahila Ayog helpline: 181",
                        "Contact MALSA for free legal aid",
                        "Keep all documents safe (marriage certificate, etc.)"
                ),
                "Family Court and Legal Services Authority will help in family disputes"
        ));

        resourceMap.put("Criminal", new LegalResource(
                "Criminal",
                "Local Police Station / Maharashtra Police",
                "100 (Police) / 112 (Emergency)",
                "Indian Penal Code, 1860 / Code of Criminal Procedure, 1973",
                List.of(
                        "Immediately call 100 or 112",
                        "File FIR at nearest police station",
                        "Keep all evidence and witness information safe",
                        "Call 1516 for free legal aid",
                        "Contact an advocate for bail application in court"
                ),
                "Contact police immediately and file FIR in criminal matters"
        ));

        resourceMap.put("Consumer", new LegalResource(
                "Consumer",
                "Maharashtra Consumer Disputes Redressal Commission",
                "1800-11-4000 (Consumer Helpline)",
                "Consumer Protection Act, 2019",
                List.of(
                        "Call 1800-11-4000 or file complaint at consumerhelpline.gov.in",
                        "Keep purchase receipt and warranty card safe",
                        "Send written complaint to the company",
                        "File case at nearest Consumer Forum",
                        "Cases up to Rs 50 lakh can be filed in District Consumer Forum"
                ),
                "Get help from Consumer Forum for product or service complaints"
        ));

        resourceMap.put("Women Safety", new LegalResource(
                "Women Safety",
                "Maharashtra State Commission for Women / Police",
                "181 (Women Helpline) / 1091 (Women Distress) / 100 (Police)",
                "Protection of Women from Domestic Violence Act, 2005 / " +
                        "Sexual Harassment of Women at Workplace Act, 2013 / " +
                        "Indian Penal Code Section 354, 376, 498A",
                List.of(
                        "Call 100 or 112 immediately if you are in immediate danger",
                        "Call Women Helpline 181 - available 24x7",
                        "File FIR at nearest police station",
                        "Visit One Stop Centre (Sakhi Centre) - free shelter, legal and medical help available",
                        "File complaint with Maharashtra State Women Commission: 022-20822382",
                        "Contact Protection Officer for domestic violence cases",
                        "Call 1516 for free legal aid"
                ),
                "For women safety call 181 or 1091 immediately - free shelter, medical and legal help available"
        ));

        resourceMap.put("Child Safety", new LegalResource(
                "Child Safety",
                "Childline India / Child Welfare Committee",
                "1098 (Childline - 24x7 Free)",
                "Protection of Children from Sexual Offences Act (POCSO), 2012 / " +
                        "Child Labour (Prohibition and Regulation) Act, 1986 / " +
                        "Juvenile Justice Act, 2015",
                List.of(
                        "Call 1098 immediately - Childline is a free 24x7 service",
                        "File FIR at nearest police station in case of child abuse or exploitation",
                        "Contact Child Welfare Committee (CWC) for child protection",
                        "POCSO cases are filed in Special Court",
                        "Report child labour at pencil.nic.in",
                        "Do not reveal child identity publicly - it is illegal under POCSO",
                        "Call 1516 for free legal aid and counselling"
                ),
                "For child safety call Childline 1098 - completely free and available 24 hours"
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
