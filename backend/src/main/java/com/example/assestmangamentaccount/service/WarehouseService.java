package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Warehouse;
import com.example.assestmangamentaccount.repository.WarehouseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;

    public List<Warehouse> findAll() {
        return warehouseRepository.findAll();
    }

    public List<Warehouse> findActive() {
        return warehouseRepository.findByIsActiveTrue();
    }

    public Warehouse findById(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse", id));
    }

    public Warehouse create(Warehouse warehouse) {
        return warehouseRepository.save(warehouse);
    }

    public Warehouse update(Long id, Warehouse updated) {
        Warehouse existing = findById(id);
        existing.setName(updated.getName());
        existing.setCode(updated.getCode());
        existing.setAddressLine1(updated.getAddressLine1());
        existing.setAddressLine2(updated.getAddressLine2());
        existing.setCity(updated.getCity());
        existing.setProvince(updated.getProvince());
        existing.setPostalCode(updated.getPostalCode());
        existing.setIsActive(updated.getIsActive());
        return warehouseRepository.save(existing);
    }

    public void delete(Long id) {
        Warehouse warehouse = findById(id);
        warehouse.setIsActive(false);
        warehouseRepository.save(warehouse);
    }
}
