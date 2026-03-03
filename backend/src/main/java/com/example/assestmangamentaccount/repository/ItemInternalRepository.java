package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.ItemInternal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ItemInternalRepository extends JpaRepository<ItemInternal, Long> {
    Optional<ItemInternal> findByProductId(Long productId);
}
