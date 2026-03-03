package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.QuotationStatus;
import com.example.assestmangamentaccount.model.Quotation;
import com.example.assestmangamentaccount.service.QuotationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quotations")
@RequiredArgsConstructor
public class QuotationController {

    private final QuotationService quotationService;

    @GetMapping
    public List<Quotation> getAll() {
        return quotationService.findAll();
    }

    @GetMapping("/{id}")
    public Quotation getById(@PathVariable Long id) {
        return quotationService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<Quotation> getByCustomer(@PathVariable Long customerId) {
        return quotationService.findByCustomer(customerId);
    }

    @GetMapping("/status/{status}")
    public List<Quotation> getByStatus(@PathVariable QuotationStatus status) {
        return quotationService.findByStatus(status);
    }

    @GetMapping("/employee/{employeeId}")
    public List<Quotation> getByEmployee(@PathVariable Long employeeId) {
        return quotationService.findByEmployee(employeeId);
    }

    @PostMapping
    public ResponseEntity<Quotation> create(@Valid @RequestBody Quotation quotation) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quotationService.create(quotation));
    }

    @PutMapping("/{id}")
    public Quotation update(@PathVariable Long id, @Valid @RequestBody Quotation quotation) {
        return quotationService.update(id, quotation);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        quotationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
