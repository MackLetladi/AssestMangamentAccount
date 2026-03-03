package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.ProductionOrderStatus;
import com.example.assestmangamentaccount.model.ProductionOrder;
import com.example.assestmangamentaccount.service.ProductionOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/production-orders")
@RequiredArgsConstructor
public class ProductionOrderController {

    private final ProductionOrderService productionOrderService;

    @GetMapping
    public List<ProductionOrder> getAll() {
        return productionOrderService.findAll();
    }

    @GetMapping("/{id}")
    public ProductionOrder getById(@PathVariable Long id) {
        return productionOrderService.findById(id);
    }

    @GetMapping("/status/{status}")
    public List<ProductionOrder> getByStatus(@PathVariable ProductionOrderStatus status) {
        return productionOrderService.findByStatus(status);
    }

    @GetMapping("/product/{productId}")
    public List<ProductionOrder> getByProduct(@PathVariable Long productId) {
        return productionOrderService.findByProduct(productId);
    }

    @PostMapping
    public ResponseEntity<ProductionOrder> create(@Valid @RequestBody ProductionOrder order) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productionOrderService.create(order));
    }

    @PutMapping("/{id}")
    public ProductionOrder update(@PathVariable Long id, @Valid @RequestBody ProductionOrder order) {
        return productionOrderService.update(id, order);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productionOrderService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
