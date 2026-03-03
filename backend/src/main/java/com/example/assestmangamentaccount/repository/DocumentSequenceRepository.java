package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.DocumentSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DocumentSequenceRepository extends JpaRepository<DocumentSequence, Long> {
    Optional<DocumentSequence> findByDocumentTypeAndYear(String documentType, Integer year);
}
