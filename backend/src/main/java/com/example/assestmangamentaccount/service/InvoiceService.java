package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.InvoiceStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Invoice;
import com.example.assestmangamentaccount.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Invoice> findAll() {
        return invoiceRepository.findAll();
    }

    public Invoice findById(Long id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
    }

    public List<Invoice> findByCustomer(Long customerId) {
        return invoiceRepository.findByCustomerId(customerId);
    }

    public List<Invoice> findByStatus(InvoiceStatus status) {
        return invoiceRepository.findByStatus(status);
    }

    public List<Invoice> findOverdue() {
        return invoiceRepository.findOverdue();
    }

    public Invoice create(Invoice invoice) {
        invoice.setInvNumber(documentSequenceService.generateNumber("INV", "INV"));
        if (invoice.getStatus() == null) {
            invoice.setStatus(InvoiceStatus.DRAFT);
        }
        if (invoice.getBalance() == null && invoice.getTotal() != null) {
            invoice.setBalance(invoice.getTotal());
        }
        if (invoice.getDetails() != null) {
            invoice.getDetails().forEach(d -> d.setInvoice(invoice));
        }
        return invoiceRepository.save(invoice);
    }

    public Invoice update(Long id, Invoice updated) {
        Invoice existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setDueDate(updated.getDueDate());
        existing.setStatus(updated.getStatus());
        existing.setAmount(updated.getAmount());
        existing.setVatAmount(updated.getVatAmount());
        existing.setTotal(updated.getTotal());
        existing.setPaidAmount(updated.getPaidAmount());
        existing.setBalance(updated.getBalance());
        existing.setPaymentTerms(updated.getPaymentTerms());
        existing.setNotes(updated.getNotes());
        return invoiceRepository.save(existing);
    }

    public void delete(Long id) {
        invoiceRepository.deleteById(id);
    }
}
