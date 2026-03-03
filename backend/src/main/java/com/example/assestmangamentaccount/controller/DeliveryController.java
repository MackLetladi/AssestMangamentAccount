package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.DeliveryStatus;
import com.example.assestmangamentaccount.model.Delivery;
import com.example.assestmangamentaccount.service.DeliveryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryService deliveryService;

    @GetMapping
    public List<Delivery> getAll() {
        return deliveryService.findAll();
    }

    @GetMapping("/{id}")
    public Delivery getById(@PathVariable Long id) {
        return deliveryService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<Delivery> getByCustomer(@PathVariable Long customerId) {
        return deliveryService.findByCustomer(customerId);
    }

    @GetMapping("/order/{orderId}")
    public List<Delivery> getByOrder(@PathVariable Long orderId) {
        return deliveryService.findByOrder(orderId);
    }

    @GetMapping("/status/{status}")
    public List<Delivery> getByStatus(@PathVariable DeliveryStatus status) {
        return deliveryService.findByStatus(status);
    }

    @PostMapping
    public ResponseEntity<Delivery> create(@Valid @RequestBody Delivery delivery) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deliveryService.create(delivery));
    }

    @PutMapping("/{id}")
    public Delivery update(@PathVariable Long id, @Valid @RequestBody Delivery delivery) {
        return deliveryService.update(id, delivery);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        deliveryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
