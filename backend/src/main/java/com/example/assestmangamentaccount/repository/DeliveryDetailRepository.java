package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.DeliveryDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DeliveryDetailRepository extends JpaRepository<DeliveryDetail, Long> {
    List<DeliveryDetail> findByDeliveryId(Long deliveryId);
}
