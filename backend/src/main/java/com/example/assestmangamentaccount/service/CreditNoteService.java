package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.CreditNoteStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.CreditNote;
import com.example.assestmangamentaccount.repository.CreditNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CreditNoteService {

    private final CreditNoteRepository creditNoteRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<CreditNote> findAll() {
        return creditNoteRepository.findAll();
    }

    public CreditNote findById(Long id) {
        return creditNoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CreditNote", id));
    }

    public List<CreditNote> findByCustomer(Long customerId) {
        return creditNoteRepository.findByCustomerId(customerId);
    }

    public List<CreditNote> findByInvoice(Long invoiceId) {
        return creditNoteRepository.findByInvoiceId(invoiceId);
    }

    public List<CreditNote> findByStatus(CreditNoteStatus status) {
        return creditNoteRepository.findByStatus(status);
    }

    public CreditNote create(CreditNote creditNote) {
        creditNote.setCnNumber(documentSequenceService.generateNumber("CN", "CN"));
        if (creditNote.getStatus() == null) {
            creditNote.setStatus(CreditNoteStatus.DRAFT);
        }
        return creditNoteRepository.save(creditNote);
    }

    public CreditNote update(Long id, CreditNote updated) {
        CreditNote existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setAmount(updated.getAmount());
        existing.setReason(updated.getReason());
        existing.setStatus(updated.getStatus());
        return creditNoteRepository.save(existing);
    }

    public void delete(Long id) {
        creditNoteRepository.deleteById(id);
    }
}
