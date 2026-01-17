package com.rahul.fyrechat.controller;

import com.rahul.fyrechat.dto.AuthDtos.*;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.UserRepository;
import com.rahul.fyrechat.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtService jwtService;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody @Valid SignupRequest req) {
        if (userRepo.existsByUsername(req.username())) return ResponseEntity.badRequest().body("Username taken");
        if (userRepo.existsByEmail(req.email())) return ResponseEntity.badRequest().body("Email taken");

        User user = User.builder()
                .username(req.username())
                .email(req.email())
                .password(encoder.encode(req.password()))
                .build();
        userRepo.save(user);
        String token = jwtService.generateToken(user.getUsername());
        return ResponseEntity.ok(new JwtResponse(token));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid LoginRequest req) {
        var authToken = new UsernamePasswordAuthenticationToken(req.usernameOrEmail(), req.password());
        authManager.authenticate(authToken);

        // ✅ fetch actual user and always sign token with canonical username
        User user = userRepo.findByUsername(req.usernameOrEmail())
                .orElseGet(() -> userRepo.findByEmail(req.usernameOrEmail())
                        .orElseThrow(() -> new RuntimeException("User not found")));

        String token = jwtService.generateToken(user.getUsername());
        return ResponseEntity.ok(new JwtResponse(token));
    }
}