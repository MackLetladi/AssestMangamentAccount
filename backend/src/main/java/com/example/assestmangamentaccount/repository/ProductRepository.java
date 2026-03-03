package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.ProductType;
import com.example.assestmangamentaccount.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByIsActiveTrue();
    List<Product> findByProductType(ProductType productType);
    List<Product> findByProductTypeAndIsActiveTrue(ProductType productType);
    Optional<Product> findBySku(String sku);
    List<Product> findByNameContainingIgnoreCase(String name);
    List<Product> findByCategory(String category);
}
