package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.QuotationStatus;
import com.example.assestmangamentaccount.model.Quotation;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    @Override
    @EntityGraph(attributePaths = {"customer", "employee"})
    List<Quotation> findAll();

    Optional<Quotation> findByQuoNumber(String quoNumber);
    List<Quotation> findByCustomerId(Long customerId);
    List<Quotation> findByStatus(QuotationStatus status);
    List<Quotation> findByDateBetween(LocalDate from, LocalDate to);
    List<Quotation> findByEmployeeId(Long employeeId);
}
