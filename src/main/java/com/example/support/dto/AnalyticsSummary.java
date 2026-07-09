package com.example.support.dto;

import java.util.Map;

public record AnalyticsSummary(
        long totalTickets,
        long escalatedTickets,
        long slaBreachedTickets,
        Map<String, Long> byStatus,
        Map<String, Long> byPriority,
        Map<String, Long> byCategory,
        Map<String, Long> bySentiment
) {
}
