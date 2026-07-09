package com.example.support.service;

import com.example.support.dto.AnalyticsSummary;
import com.example.support.model.Ticket;
import com.example.support.repository.TicketRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {
    private final TicketRepository ticketRepository;
    private final SlaService slaService;

    public AnalyticsService(TicketRepository ticketRepository, SlaService slaService) {
        this.ticketRepository = ticketRepository;
        this.slaService = slaService;
    }

    public AnalyticsSummary summary() {
        List<Ticket> tickets = ticketRepository.findAll();
        return new AnalyticsSummary(
                tickets.size(),
                tickets.stream().filter(Ticket::isEscalated).count(),
                tickets.stream().filter(slaService::isBreached).count(),
                countBy(tickets, ticket -> ticket.getStatus().name()),
                countBy(tickets, ticket -> ticket.getPriority().name()),
                countBy(tickets, Ticket::getCategory),
                countBy(tickets, ticket -> ticket.getSentiment().name())
        );
    }

    private Map<String, Long> countBy(List<Ticket> tickets, Function<Ticket, String> classifier) {
        return tickets.stream().collect(Collectors.groupingBy(classifier, Collectors.counting()));
    }
}
