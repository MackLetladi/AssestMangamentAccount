package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.CreditNoteStatus;
import com.example.assestmangamentaccount.model.CreditNote;
import com.example.assestmangamentaccount.service.CreditNoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/credit-notes")
@RequiredArgsConstructor
public class CreditNoteController {

    private final CreditNoteService creditNoteService;

    @GetMapping
    public List<CreditNote> getAll() {
        return creditNoteService.findAll();
    }

    @GetMapping("/{id}")
    public CreditNote getById(@PathVariable Long id) {
        return creditNoteService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<CreditNote> getByCustomer(@PathVariable Long customerId) {
        return creditNoteService.findByCustomer(customerId);
    }

    @GetMapping("/invoice/{invoiceId}")
    public List<CreditNote> getByInvoice(@PathVariable Long invoiceId) {
        return creditNoteService.findByInvoice(invoiceId);
    }

    @GetMapping("/status/{status}")
    public List<CreditNote> getByStatus(@PathVariable CreditNoteStatus status) {
        return creditNoteService.findByStatus(status);
    }

    @PostMapping
    public ResponseEntity<CreditNote> create(@Valid @RequestBody CreditNote creditNote) {
        return ResponseEntity.status(HttpStatus.CREATED).body(creditNoteService.create(creditNote));
    }

    @PutMapping("/{id}")
    public CreditNote update(@PathVariable Long id, @Valid @RequestBody CreditNote creditNote) {
        return creditNoteService.update(id, creditNote);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        creditNoteService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
