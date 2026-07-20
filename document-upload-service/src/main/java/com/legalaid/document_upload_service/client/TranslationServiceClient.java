package com.legalaid.document_upload_service.client;


import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

@FeignClient(name = "translation-service",url ="${translation.service.url}")
public interface TranslationServiceClient {

    @PostMapping("/api/translation/translate")
    Map<String, Object> translate(@RequestBody Map<String, String> request);
}
