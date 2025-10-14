package com.rahul.fyrechat.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {
    public record SignupRequest(
            @NotBlank @Size(min=3, max=30) String username,
            @NotBlank @Email @Size(max=100) String email,
            @NotBlank @Size(min=6, max=100) String password
    ) {}

    public record LoginRequest(
            @NotBlank String usernameOrEmail,
            @NotBlank String password
    ) {}

    public record JwtResponse(String token) {}
}