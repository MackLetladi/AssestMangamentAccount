package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    List<Employee> findByActiveTrue();
    List<Employee> findByNameContainingIgnoreCaseOrSurnameContainingIgnoreCase(String name, String surname);
}
