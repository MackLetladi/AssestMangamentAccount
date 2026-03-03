package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.RequisitionStatus;
import com.example.assestmangamentaccount.model.InternalRequisition;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InternalRequisitionRepository extends JpaRepository<InternalRequisition, Long> {

    @Override
    @EntityGraph(attributePaths = {"requestedBy", "approvedBy", "warehouse"})
    List<InternalRequisition> findAll();

    Optional<InternalRequisition> findByReqNumber(String reqNumber);
    List<InternalRequisition> findByStatus(RequisitionStatus status);
    List<InternalRequisition> findByDepartment(String department);
    List<InternalRequisition> findByRequestedById(Long employeeId);
}
