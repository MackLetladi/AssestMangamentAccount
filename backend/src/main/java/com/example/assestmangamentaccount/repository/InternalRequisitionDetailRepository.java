package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.InternalRequisitionDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InternalRequisitionDetailRepository extends JpaRepository<InternalRequisitionDetail, Long> {
    List<InternalRequisitionDetail> findByRequisitionId(Long requisitionId);
}
