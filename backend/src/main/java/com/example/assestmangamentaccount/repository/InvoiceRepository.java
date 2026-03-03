package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.InvoiceStatus;
import com.example.assestmangamentaccount.model.Invoice;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    @Override
    @EntityGraph(attributePaths = {"customer", "employee"})
    List<Invoice> findAll();

    Optional<Invoice> findByInvNumber(String invNumber);
    List<Invoice> findByCustomerId(Long customerId);
    List<Invoice> findByStatus(InvoiceStatus status);
    List<Invoice> findByDateBetween(LocalDate from, LocalDate to);

    @Query("SELECT i FROM Invoice i WHERE i.dueDate < CURRENT_DATE AND i.balance > 0")
    List<Invoice> findOverdue();
}
