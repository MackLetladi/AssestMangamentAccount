package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Supplier;
import com.example.assestmangamentaccount.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public List<Supplier> findAll() {
        return supplierRepository.findAll();
    }

    public List<Supplier> findActive() {
        return supplierRepository.findByIsActiveTrue();
    }

    public Supplier findById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", id));
    }

    public List<Supplier> search(String name) {
        return supplierRepository.findByNameContainingIgnoreCase(name);
    }

    public Supplier create(Supplier supplier) {
        return supplierRepository.save(supplier);
    }

    public Supplier update(Long id, Supplier updated) {
        Supplier existing = findById(id);
        existing.setName(updated.getName());
        existing.setContactPerson(updated.getContactPerson());
        existing.setType(updated.getType());
        existing.setRegNumber(updated.getRegNumber());
        existing.setVatNumber(updated.getVatNumber());
        existing.setTaxNumber(updated.getTaxNumber());
        existing.setPhoneNumber1(updated.getPhoneNumber1());
        existing.setPhoneNumber2(updated.getPhoneNumber2());
        existing.setEmail(updated.getEmail());
        existing.setPaymentTerms(updated.getPaymentTerms());
        existing.setNotes(updated.getNotes());
        existing.setIsActive(updated.getIsActive());
        return supplierRepository.save(existing);
    }

    public void delete(Long id) {
        Supplier supplier = findById(id);
        supplier.setIsActive(false);
        supplierRepository.save(supplier);
    }
}
