package com.example.support.dto;

public record AiClassificationResponse(
        String category,
        String priority,
        String sentiment,
        String assignedTeam,
        String suggestedReply
) {
}
