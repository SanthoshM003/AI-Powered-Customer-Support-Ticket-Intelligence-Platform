package com.example.support.service;

import com.example.support.model.Ticket;
import com.example.support.model.TicketPriority;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class SlaService {
    private final int highHours;
    private final int mediumHours;
    private final int lowHours;

    public SlaService(
            @Value("${support.sla.high-hours}") int highHours,
            @Value("${support.sla.medium-hours}") int mediumHours,
            @Value("${support.sla.low-hours}") int lowHours
    ) {
        this.highHours = highHours;
        this.mediumHours = mediumHours;
        this.lowHours = lowHours;
    }

    public LocalDateTime calculateDueDate(TicketPriority priority) {
        int hours = switch (priority) {
            case HIGH -> highHours;
            case MEDIUM -> mediumHours;
            case LOW -> lowHours;
        };
        return LocalDateTime.now().plusHours(hours);
    }

    public boolean isBreached(Ticket ticket) {
        return ticket.getSlaDueDate() != null && ticket.getSlaDueDate().isBefore(LocalDateTime.now());
    }
}
