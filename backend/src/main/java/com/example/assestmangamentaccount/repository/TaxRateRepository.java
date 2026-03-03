package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.TaxRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaxRateRepository extends JpaRepository<TaxRate, Long> {
    List<TaxRate> findByIsActiveTrue();
    Optional<TaxRate> findByTaxCode(String taxCode);
}
