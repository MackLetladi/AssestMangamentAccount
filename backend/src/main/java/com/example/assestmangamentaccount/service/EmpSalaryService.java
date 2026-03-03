package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.EmpSalary;
import com.example.assestmangamentaccount.repository.EmpSalaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EmpSalaryService {

    private final EmpSalaryRepository empSalaryRepository;

    public List<EmpSalary> findByEmployee(Long employeeId) {
        return empSalaryRepository.findByEmployeeId(employeeId);
    }

    public EmpSalary findById(Long id) {
        return empSalaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("EmpSalary", id));
    }

    public EmpSalary create(EmpSalary salary) {
        return empSalaryRepository.save(salary);
    }

    public EmpSalary update(Long id, EmpSalary updated) {
        EmpSalary existing = findById(id);
        existing.setSalary(updated.getSalary());
        existing.setActive(updated.getActive());
        existing.setStartDate(updated.getStartDate());
        existing.setEndDate(updated.getEndDate());
        return empSalaryRepository.save(existing);
    }

    public void delete(Long id) {
        empSalaryRepository.deleteById(id);
    }
}
