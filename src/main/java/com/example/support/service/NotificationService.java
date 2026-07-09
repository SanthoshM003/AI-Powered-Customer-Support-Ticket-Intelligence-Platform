package com.example.support.service;

import com.example.support.model.Ticket;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public void sendTicketCreatedEmail(Ticket ticket) {
        log.info("Email alert: ticket {} created for {}", ticket.getTicketId(), ticket.getCustomerEmail());
    }

    public void sendEscalationAlert(Ticket ticket) {
        log.info("Escalation alert: ticket {} escalated to {}", ticket.getTicketId(), ticket.getAssignedTeam());
    }
}
