package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.RequisitionStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.InternalRequisition;
import com.example.assestmangamentaccount.repository.InternalRequisitionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class InternalRequisitionService {

    private final InternalRequisitionRepository requisitionRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<InternalRequisition> findAll() {
        return requisitionRepository.findAll();
    }

    public InternalRequisition findById(Long id) {
        return requisitionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("InternalRequisition", id));
    }

    public List<InternalRequisition> findByStatus(RequisitionStatus status) {
        return requisitionRepository.findByStatus(status);
    }

    public List<InternalRequisition> findByDepartment(String department) {
        return requisitionRepository.findByDepartment(department);
    }

    public InternalRequisition create(InternalRequisition requisition) {
        requisition.setReqNumber(documentSequenceService.generateNumber("REQ", "REQ"));
        if (requisition.getStatus() == null) {
            requisition.setStatus(RequisitionStatus.PENDING);
        }
        if (requisition.getDetails() != null) {
            requisition.getDetails().forEach(d -> d.setRequisition(requisition));
        }
        return requisitionRepository.save(requisition);
    }

    public InternalRequisition update(Long id, InternalRequisition updated) {
        InternalRequisition existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setDepartment(updated.getDepartment());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return requisitionRepository.save(existing);
    }

    public void delete(Long id) {
        requisitionRepository.deleteById(id);
    }
}
