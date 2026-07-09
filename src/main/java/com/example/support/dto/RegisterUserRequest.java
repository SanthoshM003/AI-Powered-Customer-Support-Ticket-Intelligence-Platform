package com.example.support.dto;

import com.example.support.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RegisterUserRequest(
        @NotBlank String name,
        @Email String email,
        @NotBlank String password,
        Role role
) {
}
