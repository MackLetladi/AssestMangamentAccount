package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.EmpSalary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmpSalaryRepository extends JpaRepository<EmpSalary, Long> {
    List<EmpSalary> findByEmployeeId(Long employeeId);
    List<EmpSalary> findByEmployeeIdAndActiveTrue(Long employeeId);
}
