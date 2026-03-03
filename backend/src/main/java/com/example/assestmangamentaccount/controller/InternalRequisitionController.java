package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.enums.RequisitionStatus;
import com.example.assestmangamentaccount.model.InternalRequisition;
import com.example.assestmangamentaccount.service.InternalRequisitionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requisitions")
@RequiredArgsConstructor
public class InternalRequisitionController {

    private final InternalRequisitionService requisitionService;

    @GetMapping
    public List<InternalRequisition> getAll() {
        return requisitionService.findAll();
    }

    @GetMapping("/{id}")
    public InternalRequisition getById(@PathVariable Long id) {
        return requisitionService.findById(id);
    }

    @GetMapping("/status/{status}")
    public List<InternalRequisition> getByStatus(@PathVariable RequisitionStatus status) {
        return requisitionService.findByStatus(status);
    }

    @GetMapping("/department/{department}")
    public List<InternalRequisition> getByDepartment(@PathVariable String department) {
        return requisitionService.findByDepartment(department);
    }

    @PostMapping
    public ResponseEntity<InternalRequisition> create(@Valid @RequestBody InternalRequisition requisition) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requisitionService.create(requisition));
    }

    @PutMapping("/{id}")
    public InternalRequisition update(@PathVariable Long id, @Valid @RequestBody InternalRequisition requisition) {
        return requisitionService.update(id, requisition);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        requisitionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
