package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.MovementType;
import com.example.assestmangamentaccount.model.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findByProductId(Long productId);
    List<StockMovement> findByWarehouseId(Long warehouseId);
    List<StockMovement> findByMovementType(MovementType movementType);
    List<StockMovement> findByMovementDateBetween(LocalDateTime from, LocalDateTime to);
    List<StockMovement> findTop20ByOrderByMovementDateDesc();
}
