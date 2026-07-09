package com.example.support.service;

import com.example.support.dto.AiClassificationRequest;
import com.example.support.dto.AiClassificationResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.Locale;

@Service
public class AiClassificationService {
    private final RestTemplate restTemplate = new RestTemplate();
    private final String aiServiceUrl;

    public AiClassificationService(@Value("${ai.service.url}") String aiServiceUrl) {
        this.aiServiceUrl = aiServiceUrl;
    }

    public AiClassificationResponse classify(String text) {
        try {
            return restTemplate.postForObject(
                    aiServiceUrl,
                    new AiClassificationRequest(text),
                    AiClassificationResponse.class
            );
        } catch (RestClientException ex) {
            return fallbackClassify(text);
        }
    }

    private AiClassificationResponse fallbackClassify(String text) {
        String normalized = text.toLowerCase(Locale.ROOT);
        String category = "General";
        String priority = "LOW";
        String team = "General Support";

        if (containsAny(normalized, "payment", "failed", "refund", "card", "transaction", "billing")) {
            category = "Payment Issue";
            priority = "HIGH";
            team = "Billing Team";
        } else if (containsAny(normalized, "internet", "network", "wifi", "connection", "outage")) {
            category = "Network";
            priority = "MEDIUM";
            team = "Network Operations";
        } else if (containsAny(normalized, "password", "login", "account", "reset")) {
            category = "Account Access";
            priority = "MEDIUM";
            team = "Identity Support";
        } else if (containsAny(normalized, "bug", "error", "crash", "software")) {
            category = "Software";
            priority = "MEDIUM";
            team = "Product Support";
        }

        String sentiment = containsAny(normalized, "angry", "terrible", "worst", "frustrated", "urgent")
                ? "NEGATIVE"
                : "NEUTRAL";

        return new AiClassificationResponse(category, priority, sentiment, team,
                "Thanks for contacting support. We have received your ticket and routed it to " + team + ".");
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }
}
