package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.ReturnDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReturnDetailRepository extends JpaRepository<ReturnDetail, Long> {
    List<ReturnDetail> findByReturnOrderId(Long returnId);
}
