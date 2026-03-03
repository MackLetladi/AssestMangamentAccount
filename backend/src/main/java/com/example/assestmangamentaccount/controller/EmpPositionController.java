package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.EmpPosition;
import com.example.assestmangamentaccount.service.EmpPositionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-positions")
@RequiredArgsConstructor
public class EmpPositionController {

    private final EmpPositionService empPositionService;

    @GetMapping("/employee/{employeeId}")
    public List<EmpPosition> getByEmployee(@PathVariable Long employeeId) {
        return empPositionService.findByEmployee(employeeId);
    }

    @GetMapping("/{id}")
    public EmpPosition getById(@PathVariable Long id) {
        return empPositionService.findById(id);
    }

    @PostMapping
    public ResponseEntity<EmpPosition> create(@Valid @RequestBody EmpPosition position) {
        return ResponseEntity.status(HttpStatus.CREATED).body(empPositionService.create(position));
    }

    @PutMapping("/{id}")
    public EmpPosition update(@PathVariable Long id, @Valid @RequestBody EmpPosition position) {
        return empPositionService.update(id, position);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        empPositionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
