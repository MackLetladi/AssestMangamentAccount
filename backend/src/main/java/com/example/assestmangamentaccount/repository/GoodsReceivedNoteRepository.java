package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.GrnStatus;
import com.example.assestmangamentaccount.model.GoodsReceivedNote;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GoodsReceivedNoteRepository extends JpaRepository<GoodsReceivedNote, Long> {

    @Override
    @EntityGraph(attributePaths = {"purchaseOrder", "supplier", "warehouse", "employee"})
    List<GoodsReceivedNote> findAll();

    Optional<GoodsReceivedNote> findByGrnNumber(String grnNumber);
    List<GoodsReceivedNote> findByPurchaseOrderId(Long purchaseOrderId);
    List<GoodsReceivedNote> findBySupplierId(Long supplierId);
    List<GoodsReceivedNote> findByStatus(GrnStatus status);
}
