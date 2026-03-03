package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.QuotationStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Quotation;
import com.example.assestmangamentaccount.repository.QuotationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Quotation> findAll() {
        return quotationRepository.findAll();
    }

    public Quotation findById(Long id) {
        return quotationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation", id));
    }

    public List<Quotation> findByCustomer(Long customerId) {
        return quotationRepository.findByCustomerId(customerId);
    }

    public List<Quotation> findByStatus(QuotationStatus status) {
        return quotationRepository.findByStatus(status);
    }

    public List<Quotation> findByEmployee(Long employeeId) {
        return quotationRepository.findByEmployeeId(employeeId);
    }

    public Quotation create(Quotation quotation) {
        quotation.setQuoNumber(documentSequenceService.generateNumber("QUO", "QUO"));
        if (quotation.getStatus() == null) {
            quotation.setStatus(QuotationStatus.DRAFT);
        }
        if (quotation.getDetails() != null) {
            quotation.getDetails().forEach(d -> d.setQuotation(quotation));
        }
        return quotationRepository.save(quotation);
    }

    public Quotation update(Long id, Quotation updated) {
        Quotation existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setExpiryDate(updated.getExpiryDate());
        existing.setAmount(updated.getAmount());
        existing.setVatAmount(updated.getVatAmount());
        existing.setTotal(updated.getTotal());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return quotationRepository.save(existing);
    }

    public void delete(Long id) {
        quotationRepository.deleteById(id);
    }
}
