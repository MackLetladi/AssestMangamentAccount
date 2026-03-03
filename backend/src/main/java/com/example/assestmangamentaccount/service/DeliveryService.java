package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.DeliveryStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Delivery;
import com.example.assestmangamentaccount.repository.DeliveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Delivery> findAll() {
        return deliveryRepository.findAll();
    }

    public Delivery findById(Long id) {
        return deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery", id));
    }

    public List<Delivery> findByCustomer(Long customerId) {
        return deliveryRepository.findByCustomerId(customerId);
    }

    public List<Delivery> findByOrder(Long orderId) {
        return deliveryRepository.findByOrderId(orderId);
    }

    public List<Delivery> findByStatus(DeliveryStatus status) {
        return deliveryRepository.findByStatus(status);
    }

    public Delivery create(Delivery delivery) {
        delivery.setDelNumber(documentSequenceService.generateNumber("DEL", "DEL"));
        if (delivery.getStatus() == null) {
            delivery.setStatus(DeliveryStatus.PENDING);
        }
        if (delivery.getDetails() != null) {
            delivery.getDetails().forEach(d -> d.setDelivery(delivery));
        }
        return deliveryRepository.save(delivery);
    }

    public Delivery update(Long id, Delivery updated) {
        Delivery existing = findById(id);
        existing.setDeliveryDate(updated.getDeliveryDate());
        existing.setDeliveryMethod(updated.getDeliveryMethod());
        existing.setTrackingNumber(updated.getTrackingNumber());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return deliveryRepository.save(existing);
    }

    public void delete(Long id) {
        deliveryRepository.deleteById(id);
    }
}
