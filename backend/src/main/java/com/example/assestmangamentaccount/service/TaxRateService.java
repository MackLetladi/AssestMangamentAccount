package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.TaxRate;
import com.example.assestmangamentaccount.repository.TaxRateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TaxRateService {

    private final TaxRateRepository taxRateRepository;

    public List<TaxRate> findAll() {
        return taxRateRepository.findAll();
    }

    public List<TaxRate> findActive() {
        return taxRateRepository.findByIsActiveTrue();
    }

    public TaxRate findById(Long id) {
        return taxRateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TaxRate", id));
    }

    public TaxRate create(TaxRate taxRate) {
        return taxRateRepository.save(taxRate);
    }

    public TaxRate update(Long id, TaxRate updated) {
        TaxRate existing = findById(id);
        existing.setTaxCode(updated.getTaxCode());
        existing.setDescription(updated.getDescription());
        existing.setRate(updated.getRate());
        existing.setEffectiveFrom(updated.getEffectiveFrom());
        existing.setEffectiveTo(updated.getEffectiveTo());
        existing.setIsActive(updated.getIsActive());
        return taxRateRepository.save(existing);
    }

    public void delete(Long id) {
        TaxRate taxRate = findById(id);
        taxRate.setIsActive(false);
        taxRateRepository.save(taxRate);
    }
}
