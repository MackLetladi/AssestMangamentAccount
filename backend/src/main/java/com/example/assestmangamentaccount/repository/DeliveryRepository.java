package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.DeliveryStatus;
import com.example.assestmangamentaccount.model.Delivery;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    @Override
    @EntityGraph(attributePaths = {"customer", "order", "driver"})
    List<Delivery> findAll();

    Optional<Delivery> findByDelNumber(String delNumber);
    List<Delivery> findByCustomerId(Long customerId);
    List<Delivery> findByOrderId(Long orderId);
    List<Delivery> findByStatus(DeliveryStatus status);
}
