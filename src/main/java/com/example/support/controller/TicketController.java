package com.example.support.controller;

import com.example.support.dto.CreateTicketRequest;
import com.example.support.dto.StatusUpdateRequest;
import com.example.support.model.Ticket;
import com.example.support.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tickets")
public class TicketController {
    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    public Ticket createTicket(@Valid @RequestBody CreateTicketRequest request) {
        return ticketService.createTicket(request);
    }

    @GetMapping
    public List<Ticket> getTickets() {
        return ticketService.getTickets();
    }

    @PutMapping("/{id}/status")
    public Ticket updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return ticketService.updateStatus(id, request.status());
    }

    @PostMapping("/monitor-sla")
    public List<Ticket> monitorSla() {
        return ticketService.monitorSla();
    }
}
