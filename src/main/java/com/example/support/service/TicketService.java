package com.example.support.service;

import com.example.support.dto.AiClassificationResponse;
import com.example.support.dto.CreateTicketRequest;
import com.example.support.model.Sentiment;
import com.example.support.model.Ticket;
import com.example.support.model.TicketPriority;
import com.example.support.model.TicketStatus;
import com.example.support.repository.TicketRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TicketService {
    private final TicketRepository ticketRepository;
    private final AiClassificationService aiClassificationService;
    private final SlaService slaService;
    private final NotificationService notificationService;

    public TicketService(
            TicketRepository ticketRepository,
            AiClassificationService aiClassificationService,
            SlaService slaService,
            NotificationService notificationService
    ) {
        this.ticketRepository = ticketRepository;
        this.aiClassificationService = aiClassificationService;
        this.slaService = slaService;
        this.notificationService = notificationService;
    }

    public Ticket createTicket(CreateTicketRequest request) {
        AiClassificationResponse classification = aiClassificationService.classify(request.description());

        Ticket ticket = new Ticket();
        ticket.setCustomerName(request.customerName());
        ticket.setCustomerEmail(request.customerEmail());
        ticket.setDescription(request.description());
        ticket.setCategory(classification.category());
        ticket.setPriority(TicketPriority.valueOf(classification.priority().toUpperCase()));
        ticket.setSentiment(Sentiment.valueOf(classification.sentiment().toUpperCase()));
        ticket.setAssignedTeam(classification.assignedTeam());
        ticket.setSlaDueDate(slaService.calculateDueDate(ticket.getPriority()));

        if (ticket.getPriority() == TicketPriority.HIGH || ticket.getSentiment() == Sentiment.NEGATIVE) {
            ticket.setEscalated(true);
            ticket.setStatus(TicketStatus.ESCALATED);
        }

        Ticket saved = ticketRepository.save(ticket);
        notificationService.sendTicketCreatedEmail(saved);
        if (saved.isEscalated()) {
            notificationService.sendEscalationAlert(saved);
        }
        return saved;
    }

    public List<Ticket> getTickets() {
        return ticketRepository.findAll();
    }

    public Ticket updateStatus(Long id, TicketStatus status) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + id));
        ticket.setStatus(status);
        return ticketRepository.save(ticket);
    }

    public List<Ticket> monitorSla() {
        List<Ticket> overdue = ticketRepository.findOverdueActiveTickets(
                List.of(TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.ESCALATED),
                LocalDateTime.now()
        );
        overdue.forEach(ticket -> {
            if (!ticket.isEscalated()) {
                ticket.setEscalated(true);
                ticket.setStatus(TicketStatus.ESCALATED);
                notificationService.sendEscalationAlert(ticket);
            }
        });
        return ticketRepository.saveAll(overdue);
    }

    @Scheduled(fixedRate = 300000)
    public void scheduledSlaMonitor() {
        monitorSla();
    }
}
