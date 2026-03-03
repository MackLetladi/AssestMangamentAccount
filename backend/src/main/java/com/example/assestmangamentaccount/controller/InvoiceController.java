package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.InvoiceStatus;
import com.example.assestmangamentaccount.model.Invoice;
import com.example.assestmangamentaccount.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public List<Invoice> getAll() {
        return invoiceService.findAll();
    }

    @GetMapping("/{id}")
    public Invoice getById(@PathVariable Long id) {
        return invoiceService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<Invoice> getByCustomer(@PathVariable Long customerId) {
        return invoiceService.findByCustomer(customerId);
    }

    @GetMapping("/status/{status}")
    public List<Invoice> getByStatus(@PathVariable InvoiceStatus status) {
        return invoiceService.findByStatus(status);
    }

    @GetMapping("/overdue")
    public List<Invoice> getOverdue() {
        return invoiceService.findOverdue();
    }

    @PostMapping
    public ResponseEntity<Invoice> create(@Valid @RequestBody Invoice invoice) {
        return ResponseEntity.status(HttpStatus.CREATED).body(invoiceService.create(invoice));
    }

    @PutMapping("/{id}")
    public Invoice update(@PathVariable Long id, @Valid @RequestBody Invoice invoice) {
        return invoiceService.update(id, invoice);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        invoiceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
