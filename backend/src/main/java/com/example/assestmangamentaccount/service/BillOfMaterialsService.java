package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.BillOfMaterials;
import com.example.assestmangamentaccount.repository.BillOfMaterialsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class BillOfMaterialsService {

    private final BillOfMaterialsRepository bomRepository;

    public List<BillOfMaterials> findAll() {
        return bomRepository.findAll();
    }

    public BillOfMaterials findById(Long id) {
        return bomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BillOfMaterials", id));
    }

    public List<BillOfMaterials> findByProductionProduct(Long productId) {
        return bomRepository.findByProductionProductIdAndIsActiveTrue(productId);
    }

    public BillOfMaterials create(BillOfMaterials bom) {
        return bomRepository.save(bom);
    }

    public BillOfMaterials update(Long id, BillOfMaterials updated) {
        BillOfMaterials existing = findById(id);
        existing.setQuantityRequired(updated.getQuantityRequired());
        existing.setUnitOfMeasure(updated.getUnitOfMeasure());
        existing.setWasteFactorPct(updated.getWasteFactorPct());
        existing.setIsActive(updated.getIsActive());
        existing.setNotes(updated.getNotes());
        return bomRepository.save(existing);
    }

    public void delete(Long id) {
        BillOfMaterials bom = findById(id);
        bom.setIsActive(false);
        bomRepository.save(bom);
    }
}
