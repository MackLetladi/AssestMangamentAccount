package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.MovementType;
import com.example.assestmangamentaccount.exception.BadRequestException;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.*;
import com.example.assestmangamentaccount.repository.StockMovementRepository;
import com.example.assestmangamentaccount.repository.StockRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StockService {

    private final StockRepository stockRepository;
    private final StockMovementRepository stockMovementRepository;
    private final ProductService productService;
    private final WarehouseService warehouseService;

    public List<Stock> findAll() {
        return stockRepository.findAll();
    }

    public Stock findById(Long id) {
        return stockRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stock", id));
    }

    public List<Stock> findByWarehouse(Long warehouseId) {
        return stockRepository.findByWarehouseId(warehouseId);
    }

    public List<Stock> findByProduct(Long productId) {
        return stockRepository.findByProductId(productId);
    }

    public List<Stock> findBelowReorderLevel() {
        return stockRepository.findBelowReorderLevel();
    }

    public Stock getOrCreateStock(Long productId, Long warehouseId) {
        return stockRepository.findByProductIdAndWarehouseId(productId, warehouseId)
                .orElseGet(() -> {
                    Stock stock = Stock.builder()
                            .product(productService.findById(productId))
                            .warehouse(warehouseService.findById(warehouseId))
                            .quantityOnHand(0)
                            .quantityReserved(0)
                            .build();
                    return stockRepository.save(stock);
                });
    }

    public Stock update(Long id, Stock updated) {
        Stock existing = findById(id);
        existing.setReorderLevel(updated.getReorderLevel());
        existing.setReorderQuantity(updated.getReorderQuantity());
        existing.setBinLocation(updated.getBinLocation());
        return stockRepository.save(existing);
    }

    public StockMovement addMovement(Long productId, Long warehouseId, MovementType type,
                                      int quantity, String referenceType, Long referenceId,
                                      Employee employee, String notes) {
        Stock stock = getOrCreateStock(productId, warehouseId);

        switch (type) {
            case RECEIPT, RETURN, PRODUCTION_IN, ADJUSTMENT -> {
                if (quantity < 0) throw new BadRequestException("Quantity must be positive for " + type);
                stock.setQuantityOnHand(stock.getQuantityOnHand() + quantity);
            }
            case DISPATCH, INTERNAL_ISSUE, PRODUCTION_OUT -> {
                if (quantity < 0) throw new BadRequestException("Quantity must be positive for " + type);
                if (stock.getQuantityOnHand() < quantity) {
                    throw new BadRequestException("Insufficient stock. Available: " + stock.getQuantityOnHand());
                }
                stock.setQuantityOnHand(stock.getQuantityOnHand() - quantity);
            }
            case TRANSFER -> {
                stock.setQuantityOnHand(stock.getQuantityOnHand() + quantity);
            }
        }

        stockRepository.save(stock);

        StockMovement movement = StockMovement.builder()
                .movementType(type)
                .quantity(type == MovementType.DISPATCH || type == MovementType.INTERNAL_ISSUE
                        || type == MovementType.PRODUCTION_OUT ? -quantity : quantity)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .product(stock.getProduct())
                .warehouse(stock.getWarehouse())
                .employee(employee)
                .notes(notes)
                .build();

        return stockMovementRepository.save(movement);
    }

    public void reserveStock(Long productId, Long warehouseId, int quantity) {
        Stock stock = getOrCreateStock(productId, warehouseId);
        if (stock.getQuantityAvailable() < quantity) {
            throw new BadRequestException("Insufficient available stock. Available: " + stock.getQuantityAvailable());
        }
        stock.setQuantityReserved(stock.getQuantityReserved() + quantity);
        stockRepository.save(stock);
    }

    public void releaseReservation(Long productId, Long warehouseId, int quantity) {
        Stock stock = getOrCreateStock(productId, warehouseId);
        stock.setQuantityReserved(Math.max(0, stock.getQuantityReserved() - quantity));
        stockRepository.save(stock);
    }

    public List<StockMovement> getMovements() {
        return stockMovementRepository.findTop20ByOrderByMovementDateDesc();
    }

    public List<StockMovement> getMovementsByProduct(Long productId) {
        return stockMovementRepository.findByProductId(productId);
    }

    public List<StockMovement> getMovementsByWarehouse(Long warehouseId) {
        return stockMovementRepository.findByWarehouseId(warehouseId);
    }
}
