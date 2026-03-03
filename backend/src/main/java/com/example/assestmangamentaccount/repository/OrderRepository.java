package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.OrderStatus;
import com.example.assestmangamentaccount.model.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    @Override
    @EntityGraph(attributePaths = {"customer", "employee"})
    List<Order> findAll();

    Optional<Order> findByOrdNumber(String ordNumber);
    List<Order> findByCustomerId(Long customerId);
    List<Order> findByStatus(OrderStatus status);
    List<Order> findByDateBetween(LocalDate from, LocalDate to);
    List<Order> findByEmployeeId(Long employeeId);
    List<Order> findByQuotationId(Long quotationId);
}
