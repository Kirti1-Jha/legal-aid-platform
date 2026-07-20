package com.legalaid.auth_service.controller;

import com.legalaid.auth_service.model.User;
import com.legalaid.auth_service.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        String token = authService.register(
                request.email(),
                request.password(),
                User.Role.valueOf(request.role().toUpperCase())
        );
        return ResponseEntity.ok(token);
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody LoginRequest request) {
        String token = authService.login(request.email(), request.password());
        return ResponseEntity.ok(token);
    }

    // Simple test endpoints to verify JWT protection
    @GetMapping("/test/citizen")
    public ResponseEntity<String> citizenTest() {
        return ResponseEntity.ok("Hello CITIZEN! JWT is working!");
    }

    @GetMapping("/test/admin")
    public ResponseEntity<String> adminTest() {
        return ResponseEntity.ok("Hello ADMIN! JWT is working!");
    }

    // Request records (Java 16+ feature — clean way to receive JSON)
    record RegisterRequest(String email, String password, String role) {}
    record LoginRequest(String email, String password) {}
}