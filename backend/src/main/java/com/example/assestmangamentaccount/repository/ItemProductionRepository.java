package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.ItemProduction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ItemProductionRepository extends JpaRepository<ItemProduction, Long> {
    Optional<ItemProduction> findByProductId(Long productId);
}
