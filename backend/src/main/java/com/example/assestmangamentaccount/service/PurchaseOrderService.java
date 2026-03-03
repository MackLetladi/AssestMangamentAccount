package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.PurchaseOrderStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.PurchaseOrder;
import com.example.assestmangamentaccount.repository.PurchaseOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<PurchaseOrder> findAll() {
        return purchaseOrderRepository.findAll();
    }

    public PurchaseOrder findById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PurchaseOrder", id));
    }

    public List<PurchaseOrder> findBySupplier(Long supplierId) {
        return purchaseOrderRepository.findBySupplierId(supplierId);
    }

    public List<PurchaseOrder> findByStatus(PurchaseOrderStatus status) {
        return purchaseOrderRepository.findByStatus(status);
    }

    public PurchaseOrder create(PurchaseOrder po) {
        po.setPoNumber(documentSequenceService.generateNumber("PO", "PO"));
        if (po.getStatus() == null) {
            po.setStatus(PurchaseOrderStatus.DRAFT);
        }
        return purchaseOrderRepository.save(po);
    }

    public PurchaseOrder update(Long id, PurchaseOrder updated) {
        PurchaseOrder existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setExpectedDeliveryDate(updated.getExpectedDeliveryDate());
        existing.setAmount(updated.getAmount());
        existing.setVatAmount(updated.getVatAmount());
        existing.setTotal(updated.getTotal());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return purchaseOrderRepository.save(existing);
    }

    public void delete(Long id) {
        purchaseOrderRepository.deleteById(id);
    }
}
