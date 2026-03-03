package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.ProductionOrderStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.ProductionOrder;
import com.example.assestmangamentaccount.repository.ProductionOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductionOrderService {

    private final ProductionOrderRepository productionOrderRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<ProductionOrder> findAll() {
        return productionOrderRepository.findAll();
    }

    public ProductionOrder findById(Long id) {
        return productionOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductionOrder", id));
    }

    public List<ProductionOrder> findByStatus(ProductionOrderStatus status) {
        return productionOrderRepository.findByStatus(status);
    }

    public List<ProductionOrder> findByProduct(Long productId) {
        return productionOrderRepository.findByProductId(productId);
    }

    public ProductionOrder create(ProductionOrder order) {
        order.setProdOrderNumber(documentSequenceService.generateNumber("PRD", "PRD"));
        if (order.getStatus() == null) {
            order.setStatus(ProductionOrderStatus.DRAFT);
        }
        if (order.getDetails() != null) {
            order.getDetails().forEach(d -> d.setProductionOrder(order));
        }
        return productionOrderRepository.save(order);
    }

    public ProductionOrder update(Long id, ProductionOrder updated) {
        ProductionOrder existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setPlannedStartDate(updated.getPlannedStartDate());
        existing.setPlannedEndDate(updated.getPlannedEndDate());
        existing.setActualStartDate(updated.getActualStartDate());
        existing.setActualEndDate(updated.getActualEndDate());
        existing.setQuantityToProduce(updated.getQuantityToProduce());
        existing.setQuantityProduced(updated.getQuantityProduced());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return productionOrderRepository.save(existing);
    }

    public void delete(Long id) {
        productionOrderRepository.deleteById(id);
    }
}
