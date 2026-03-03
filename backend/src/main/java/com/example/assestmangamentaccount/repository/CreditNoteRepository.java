package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.CreditNoteStatus;
import com.example.assestmangamentaccount.model.CreditNote;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CreditNoteRepository extends JpaRepository<CreditNote, Long> {

    @Override
    @EntityGraph(attributePaths = {"invoice", "customer", "employee"})
    List<CreditNote> findAll();

    Optional<CreditNote> findByCnNumber(String cnNumber);
    List<CreditNote> findByCustomerId(Long customerId);
    List<CreditNote> findByInvoiceId(Long invoiceId);
    List<CreditNote> findByStatus(CreditNoteStatus status);
}
