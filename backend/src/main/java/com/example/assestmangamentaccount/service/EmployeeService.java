package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Employee;
import com.example.assestmangamentaccount.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public List<Employee> findAll() {
        return employeeRepository.findAll();
    }

    public List<Employee> findActive() {
        return employeeRepository.findByActiveTrue();
    }

    public Employee findById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", id));
    }

    public List<Employee> search(String query) {
        return employeeRepository.findByNameContainingIgnoreCaseOrSurnameContainingIgnoreCase(query, query);
    }

    public Employee create(Employee employee) {
        return employeeRepository.save(employee);
    }

    public Employee update(Long id, Employee updated) {
        Employee existing = findById(id);
        existing.setName(updated.getName());
        existing.setSurname(updated.getSurname());
        existing.setEmploymentDate(updated.getEmploymentDate());
        existing.setIdNumber(updated.getIdNumber());
        existing.setPhoneNumber(updated.getPhoneNumber());
        existing.setEmail(updated.getEmail());
        existing.setActive(updated.getActive());
        return employeeRepository.save(existing);
    }

    public void delete(Long id) {
        Employee employee = findById(id);
        employee.setActive(false);
        employeeRepository.save(employee);
    }
}
