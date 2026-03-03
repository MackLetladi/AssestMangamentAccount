package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.BillOfMaterials;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BillOfMaterialsRepository extends JpaRepository<BillOfMaterials, Long> {

    @Override
    @EntityGraph(attributePaths = {"productionProduct", "componentProduct"})
    List<BillOfMaterials> findAll();

    List<BillOfMaterials> findByProductionProductId(Long productionProductId);
    List<BillOfMaterials> findByProductionProductIdAndIsActiveTrue(Long productionProductId);
    List<BillOfMaterials> findByComponentProductId(Long componentProductId);
}
