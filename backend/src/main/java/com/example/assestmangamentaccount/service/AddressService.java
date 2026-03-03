package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Address;
import com.example.assestmangamentaccount.repository.AddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AddressService {

    private final AddressRepository addressRepository;

    public List<Address> findAll() {
        return addressRepository.findAll();
    }

    public Address findById(Long id) {
        return addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address", id));
    }

    public List<Address> findByCustomerId(Long customerId) {
        return addressRepository.findByCustomerId(customerId);
    }

    public List<Address> findBySupplierId(Long supplierId) {
        return addressRepository.findBySupplierId(supplierId);
    }

    public Address create(Address address) {
        return addressRepository.save(address);
    }

    public Address update(Long id, Address updated) {
        Address existing = findById(id);
        existing.setAddressName(updated.getAddressName());
        existing.setAddressType(updated.getAddressType());
        existing.setAddressLine1(updated.getAddressLine1());
        existing.setAddressLine2(updated.getAddressLine2());
        existing.setCity(updated.getCity());
        existing.setProvince(updated.getProvince());
        existing.setPostalCode(updated.getPostalCode());
        existing.setCountry(updated.getCountry());
        return addressRepository.save(existing);
    }

    public void delete(Long id) {
        addressRepository.deleteById(id);
    }
}
