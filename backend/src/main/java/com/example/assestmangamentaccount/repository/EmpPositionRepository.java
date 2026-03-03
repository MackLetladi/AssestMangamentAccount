package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.EmpPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmpPositionRepository extends JpaRepository<EmpPosition, Long> {
    List<EmpPosition> findByEmployeeId(Long employeeId);
    List<EmpPosition> findByEmployeeIdAndActiveTrue(Long employeeId);
}
