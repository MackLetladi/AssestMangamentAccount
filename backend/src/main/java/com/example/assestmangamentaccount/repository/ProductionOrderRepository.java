package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.ProductionOrderStatus;
import com.example.assestmangamentaccount.model.ProductionOrder;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductionOrderRepository extends JpaRepository<ProductionOrder, Long> {

    @Override
    @EntityGraph(attributePaths = {"product", "warehouse", "employee"})
    List<ProductionOrder> findAll();

    Optional<ProductionOrder> findByProdOrderNumber(String prodOrderNumber);
    List<ProductionOrder> findByStatus(ProductionOrderStatus status);
    List<ProductionOrder> findByProductId(Long productId);
}
