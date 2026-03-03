package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.model.DocumentSequence;
import com.example.assestmangamentaccount.repository.DocumentSequenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class DocumentSequenceService {

    private final DocumentSequenceRepository documentSequenceRepository;

    @Transactional
    public String generateNumber(String documentType, String prefix) {
        int year = LocalDate.now().getYear();
        DocumentSequence seq = documentSequenceRepository
                .findByDocumentTypeAndYear(documentType, year)
                .orElseGet(() -> {
                    DocumentSequence newSeq = DocumentSequence.builder()
                            .documentType(documentType)
                            .prefix(prefix)
                            .currentNumber(0)
                            .year(year)
                            .format("{PREFIX}-{YEAR}-{NUM:04d}")
                            .build();
                    return documentSequenceRepository.save(newSeq);
                });

        seq.setCurrentNumber(seq.getCurrentNumber() + 1);
        documentSequenceRepository.save(seq);

        return String.format("%s-%d-%04d", prefix, year, seq.getCurrentNumber());
    }
}
