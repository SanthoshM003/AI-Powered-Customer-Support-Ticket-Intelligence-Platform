package com.example.support.repository;

import com.example.support.model.Ticket;
import com.example.support.model.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    @Query("""
            select ticket from Ticket ticket
            where ticket.status in :statuses
            and ticket.slaDueDate < :now
            """)
    List<Ticket> findOverdueActiveTickets(
            @Param("statuses") List<TicketStatus> statuses,
            @Param("now") LocalDateTime now
    );
}
