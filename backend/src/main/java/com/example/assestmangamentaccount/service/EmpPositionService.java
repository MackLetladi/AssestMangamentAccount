package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.EmpPosition;
import com.example.assestmangamentaccount.repository.EmpPositionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EmpPositionService {

    private final EmpPositionRepository empPositionRepository;

    public List<EmpPosition> findByEmployee(Long employeeId) {
        return empPositionRepository.findByEmployeeId(employeeId);
    }

    public EmpPosition findById(Long id) {
        return empPositionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("EmpPosition", id));
    }

    public EmpPosition create(EmpPosition position) {
        return empPositionRepository.save(position);
    }

    public EmpPosition update(Long id, EmpPosition updated) {
        EmpPosition existing = findById(id);
        existing.setPosition(updated.getPosition());
        existing.setActive(updated.getActive());
        existing.setStartDate(updated.getStartDate());
        existing.setEndDate(updated.getEndDate());
        return empPositionRepository.save(existing);
    }

    public void delete(Long id) {
        empPositionRepository.deleteById(id);
    }
}
