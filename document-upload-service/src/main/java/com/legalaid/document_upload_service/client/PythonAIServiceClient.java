package com.legalaid.document_upload_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@FeignClient(name = "python-ai-service", url = "${python.service.url}")
public interface PythonAIServiceClient {

    @PostMapping(value = "/api/ocr/process", consumes = "multipart/form-data")
    Map<String, Object> processDocument(@RequestPart("file") MultipartFile file);
}