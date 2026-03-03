package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.ItemSales;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ItemSalesRepository extends JpaRepository<ItemSales, Long> {
    Optional<ItemSales> findByProductId(Long productId);
}
