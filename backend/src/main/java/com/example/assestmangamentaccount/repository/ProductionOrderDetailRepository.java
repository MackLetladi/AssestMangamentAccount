package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.ProductionOrderDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductionOrderDetailRepository extends JpaRepository<ProductionOrderDetail, Long> {
    List<ProductionOrderDetail> findByProductionOrderId(Long productionOrderId);
}
