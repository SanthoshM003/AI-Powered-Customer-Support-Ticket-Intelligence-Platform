package com.example.support.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateTicketRequest(
        @NotBlank String customerName,
        @Email String customerEmail,
        @NotBlank String description
) {
}
