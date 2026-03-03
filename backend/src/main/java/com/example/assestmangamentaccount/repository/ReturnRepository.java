package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.enums.ReturnStatus;
import com.example.assestmangamentaccount.model.Return;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReturnRepository extends JpaRepository<Return, Long> {

    @Override
    @EntityGraph(attributePaths = {"customer", "invoice", "delivery", "employee"})
    List<Return> findAll();

    Optional<Return> findByRetNumber(String retNumber);
    List<Return> findByCustomerId(Long customerId);
    List<Return> findByStatus(ReturnStatus status);
}
