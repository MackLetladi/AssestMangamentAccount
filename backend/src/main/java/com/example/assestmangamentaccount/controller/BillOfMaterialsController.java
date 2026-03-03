package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.BillOfMaterials;
import com.example.assestmangamentaccount.service.BillOfMaterialsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bom")
@RequiredArgsConstructor
public class BillOfMaterialsController {

    private final BillOfMaterialsService bomService;

    @GetMapping
    public List<BillOfMaterials> getAll() {
        return bomService.findAll();
    }

    @GetMapping("/{id}")
    public BillOfMaterials getById(@PathVariable Long id) {
        return bomService.findById(id);
    }

    @GetMapping("/product/{productId}")
    public List<BillOfMaterials> getByProduct(@PathVariable Long productId) {
        return bomService.findByProductionProduct(productId);
    }

    @PostMapping
    public ResponseEntity<BillOfMaterials> create(@Valid @RequestBody BillOfMaterials bom) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bomService.create(bom));
    }

    @PutMapping("/{id}")
    public BillOfMaterials update(@PathVariable Long id, @Valid @RequestBody BillOfMaterials bom) {
        return bomService.update(id, bom);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bomService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
