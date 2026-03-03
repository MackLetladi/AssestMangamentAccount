package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.TaxRate;
import com.example.assestmangamentaccount.service.TaxRateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tax-rates")
@RequiredArgsConstructor
public class TaxRateController {

    private final TaxRateService taxRateService;

    @GetMapping
    public List<TaxRate> getAll() {
        return taxRateService.findAll();
    }

    @GetMapping("/active")
    public List<TaxRate> getActive() {
        return taxRateService.findActive();
    }

    @GetMapping("/{id}")
    public TaxRate getById(@PathVariable Long id) {
        return taxRateService.findById(id);
    }

    @PostMapping
    public ResponseEntity<TaxRate> create(@Valid @RequestBody TaxRate taxRate) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taxRateService.create(taxRate));
    }

    @PutMapping("/{id}")
    public TaxRate update(@PathVariable Long id, @Valid @RequestBody TaxRate taxRate) {
        return taxRateService.update(id, taxRate);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        taxRateService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
