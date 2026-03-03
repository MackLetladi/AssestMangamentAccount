package com.example.assestmangamentaccount.controller;

import com.example.assestmangamentaccount.model.EmpSalary;
import com.example.assestmangamentaccount.service.EmpSalaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee-salaries")
@RequiredArgsConstructor
public class EmpSalaryController {

    private final EmpSalaryService empSalaryService;

    @GetMapping("/employee/{employeeId}")
    public List<EmpSalary> getByEmployee(@PathVariable Long employeeId) {
        return empSalaryService.findByEmployee(employeeId);
    }

    @GetMapping("/{id}")
    public EmpSalary getById(@PathVariable Long id) {
        return empSalaryService.findById(id);
    }

    @PostMapping
    public ResponseEntity<EmpSalary> create(@Valid @RequestBody EmpSalary salary) {
        return ResponseEntity.status(HttpStatus.CREATED).body(empSalaryService.create(salary));
    }

    @PutMapping("/{id}")
    public EmpSalary update(@PathVariable Long id, @Valid @RequestBody EmpSalary salary) {
        return empSalaryService.update(id, salary);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        empSalaryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
