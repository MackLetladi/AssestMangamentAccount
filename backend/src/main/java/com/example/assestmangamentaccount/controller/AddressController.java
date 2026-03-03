package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.Address;
import com.example.assestmangamentaccount.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<Address> getAll() {
        return addressService.findAll();
    }

    @GetMapping("/{id}")
    public Address getById(@PathVariable Long id) {
        return addressService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<Address> getByCustomer(@PathVariable Long customerId) {
        return addressService.findByCustomerId(customerId);
    }

    @GetMapping("/supplier/{supplierId}")
    public List<Address> getBySupplier(@PathVariable Long supplierId) {
        return addressService.findBySupplierId(supplierId);
    }

    @PostMapping
    public ResponseEntity<Address> create(@Valid @RequestBody Address address) {
        return ResponseEntity.status(HttpStatus.CREATED).body(addressService.create(address));
    }

    @PutMapping("/{id}")
    public Address update(@PathVariable Long id, @Valid @RequestBody Address address) {
        return addressService.update(id, address);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        addressService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
