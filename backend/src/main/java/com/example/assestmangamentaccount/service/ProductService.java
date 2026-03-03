package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.ProductType;
import com.example.assestmangamentaccount.exception.BadRequestException;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.*;
import com.example.assestmangamentaccount.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final ItemSalesRepository itemSalesRepository;
    private final ItemProductionRepository itemProductionRepository;
    private final ItemInternalRepository itemInternalRepository;

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public List<Product> findActive() {
        return productRepository.findByIsActiveTrue();
    }

    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    public List<Product> findByType(ProductType type) {
        return productRepository.findByProductTypeAndIsActiveTrue(type);
    }

    public List<Product> search(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }

    public Product create(Product product) {
        if (productRepository.findBySku(product.getSku()).isPresent()) {
            throw new BadRequestException("Product with SKU " + product.getSku() + " already exists");
        }
        Product saved = productRepository.save(product);

        if (product.getItemSales() != null) {
            product.getItemSales().setProduct(saved);
            itemSalesRepository.save(product.getItemSales());
        }
        if (product.getItemProduction() != null) {
            product.getItemProduction().setProduct(saved);
            itemProductionRepository.save(product.getItemProduction());
        }
        if (product.getItemInternal() != null) {
            product.getItemInternal().setProduct(saved);
            itemInternalRepository.save(product.getItemInternal());
        }

        return saved;
    }

    public Product update(Long id, Product updated) {
        Product existing = findById(id);
        existing.setName(updated.getName());
        existing.setSku(updated.getSku());
        existing.setDescription(updated.getDescription());
        existing.setProductType(updated.getProductType());
        existing.setCategory(updated.getCategory());
        existing.setUnitOfMeasure(updated.getUnitOfMeasure());
        existing.setCostPrice(updated.getCostPrice());
        existing.setType(updated.getType());
        existing.setIsActive(updated.getIsActive());
        return productRepository.save(existing);
    }

    public void delete(Long id) {
        Product product = findById(id);
        product.setIsActive(false);
        productRepository.save(product);
    }
}
