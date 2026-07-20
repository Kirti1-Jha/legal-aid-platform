package com.legalaid.document_upload_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

@FeignClient(name = "resource-matching-service", url= "${resource.matching.service.url}")
public interface ResourceMatchingClient {

    @GetMapping("/api/resources/match")
    Map<String,Object> matchResource(@RequestParam("category") String category);
}

