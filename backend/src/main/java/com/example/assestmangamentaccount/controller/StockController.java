package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.Stock;
import com.example.assestmangamentaccount.model.StockMovement;
import com.example.assestmangamentaccount.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    @GetMapping
    public List<Stock> getAll() {
        return stockService.findAll();
    }

    @GetMapping("/{id}")
    public Stock getById(@PathVariable Long id) {
        return stockService.findById(id);
    }

    @GetMapping("/warehouse/{warehouseId}")
    public List<Stock> getByWarehouse(@PathVariable Long warehouseId) {
        return stockService.findByWarehouse(warehouseId);
    }

    @GetMapping("/product/{productId}")
    public List<Stock> getByProduct(@PathVariable Long productId) {
        return stockService.findByProduct(productId);
    }

    @GetMapping("/reorder-alerts")
    public List<Stock> getReorderAlerts() {
        return stockService.findBelowReorderLevel();
    }

    @PutMapping("/{id}")
    public Stock update(@PathVariable Long id, @RequestBody Stock stock) {
        return stockService.update(id, stock);
    }

    @GetMapping("/movements")
    public List<StockMovement> getRecentMovements() {
        return stockService.getMovements();
    }

    @GetMapping("/movements/product/{productId}")
    public List<StockMovement> getMovementsByProduct(@PathVariable Long productId) {
        return stockService.getMovementsByProduct(productId);
    }

    @GetMapping("/movements/warehouse/{warehouseId}")
    public List<StockMovement> getMovementsByWarehouse(@PathVariable Long warehouseId) {
        return stockService.getMovementsByWarehouse(warehouseId);
    }
}
