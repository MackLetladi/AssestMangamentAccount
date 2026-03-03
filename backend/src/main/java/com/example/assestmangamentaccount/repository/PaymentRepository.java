package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.Payment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Override
    @EntityGraph(attributePaths = {"invoice", "customer", "employee"})
    List<Payment> findAll();

    Optional<Payment> findByPaymentNumber(String paymentNumber);
    List<Payment> findByInvoiceId(Long invoiceId);
    List<Payment> findByCustomerId(Long customerId);
    List<Payment> findByPaymentDateBetween(LocalDate from, LocalDate to);
}
