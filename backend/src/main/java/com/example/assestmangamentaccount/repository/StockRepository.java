package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.Stock;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {

    @Override
    @EntityGraph(attributePaths = {"product", "warehouse"})
    List<Stock> findAll();

    Optional<Stock> findByProductIdAndWarehouseId(Long productId, Long warehouseId);
    List<Stock> findByWarehouseId(Long warehouseId);
    List<Stock> findByProductId(Long productId);

    @Query("SELECT s FROM Stock s WHERE s.quantityOnHand - s.quantityReserved <= s.reorderLevel")
    List<Stock> findBelowReorderLevel();
}
