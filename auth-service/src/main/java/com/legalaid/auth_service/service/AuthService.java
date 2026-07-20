package com.legalaid.auth_service.service;

import com.legalaid.auth_service.model.User;
import com.legalaid.auth_service.repository.UserRepository;
import com.legalaid.auth_service.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    public String register(String email, String password, User.Role role) {
        // Check if user already exists
        if (userRepository.findByEmail(email).isPresent()) {
            throw new RuntimeException("Email already registered!");
        }

        // Encrypt password before saving
        String encodedPassword = passwordEncoder.encode(password);

        // Create and save user
        User user = new User();
        user.setEmail(email);
        user.setPassword(encodedPassword);
        user.setRole(role);
        userRepository.save(user);

        // Return JWT token directly after register
        return jwtUtil.generateToken(email, role.name());
    }

    public String login(String email, String password) {
        // Find user by email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        // Check password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        // Return JWT token
        return jwtUtil.generateToken(email, user.getRole().name());
    }
}