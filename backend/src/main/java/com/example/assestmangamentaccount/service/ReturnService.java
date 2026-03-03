package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.ReturnStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Return;
import com.example.assestmangamentaccount.repository.ReturnRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReturnService {

    private final ReturnRepository returnRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Return> findAll() {
        return returnRepository.findAll();
    }

    public Return findById(Long id) {
        return returnRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Return", id));
    }

    public List<Return> findByCustomer(Long customerId) {
        return returnRepository.findByCustomerId(customerId);
    }

    public List<Return> findByStatus(ReturnStatus status) {
        return returnRepository.findByStatus(status);
    }

    public Return create(Return returnOrder) {
        returnOrder.setRetNumber(documentSequenceService.generateNumber("RET", "RET"));
        if (returnOrder.getStatus() == null) {
            returnOrder.setStatus(ReturnStatus.PENDING);
        }
        if (returnOrder.getDetails() != null) {
            returnOrder.getDetails().forEach(d -> d.setReturnOrder(returnOrder));
        }
        return returnRepository.save(returnOrder);
    }

    public Return update(Long id, Return updated) {
        Return existing = findById(id);
        existing.setReturnDate(updated.getReturnDate());
        existing.setReason(updated.getReason());
        existing.setStatus(updated.getStatus());
        return returnRepository.save(existing);
    }

    public void delete(Long id) {
        returnRepository.deleteById(id);
    }
}
