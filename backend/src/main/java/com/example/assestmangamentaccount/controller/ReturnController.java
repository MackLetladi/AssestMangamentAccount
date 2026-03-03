package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.ReturnStatus;
import com.example.assestmangamentaccount.model.Return;
import com.example.assestmangamentaccount.service.ReturnService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor
public class ReturnController {

    private final ReturnService returnService;

    @GetMapping
    public List<Return> getAll() {
        return returnService.findAll();
    }

    @GetMapping("/{id}")
    public Return getById(@PathVariable Long id) {
        return returnService.findById(id);
    }

    @GetMapping("/customer/{customerId}")
    public List<Return> getByCustomer(@PathVariable Long customerId) {
        return returnService.findByCustomer(customerId);
    }

    @GetMapping("/status/{status}")
    public List<Return> getByStatus(@PathVariable ReturnStatus status) {
        return returnService.findByStatus(status);
    }

    @PostMapping
    public ResponseEntity<Return> create(@Valid @RequestBody Return returnOrder) {
        return ResponseEntity.status(HttpStatus.CREATED).body(returnService.create(returnOrder));
    }

    @PutMapping("/{id}")
    public Return update(@PathVariable Long id, @Valid @RequestBody Return returnOrder) {
        return returnService.update(id, returnOrder);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        returnService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
