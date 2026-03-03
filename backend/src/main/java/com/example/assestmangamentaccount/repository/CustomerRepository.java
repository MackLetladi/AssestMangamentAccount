package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByIsActiveTrue();
    List<Customer> findByNameContainingIgnoreCaseOrSurnameContainingIgnoreCase(String name, String surname);
}
