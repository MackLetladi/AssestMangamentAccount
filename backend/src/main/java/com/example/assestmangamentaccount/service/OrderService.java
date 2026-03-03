package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.OrderStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Order;
import com.example.assestmangamentaccount.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    public Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));
    }

    public List<Order> findByCustomer(Long customerId) {
        return orderRepository.findByCustomerId(customerId);
    }

    public List<Order> findByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public List<Order> findByEmployee(Long employeeId) {
        return orderRepository.findByEmployeeId(employeeId);
    }

    public Order create(Order order) {
        order.setOrdNumber(documentSequenceService.generateNumber("ORD", "ORD"));
        if (order.getStatus() == null) {
            order.setStatus(OrderStatus.PENDING);
        }
        if (order.getDetails() != null) {
            order.getDetails().forEach(d -> d.setOrder(order));
        }
        return orderRepository.save(order);
    }

    public Order update(Long id, Order updated) {
        Order existing = findById(id);
        existing.setDate(updated.getDate());
        existing.setExpectedDeliveryDate(updated.getExpectedDeliveryDate());
        existing.setAmount(updated.getAmount());
        existing.setVatAmount(updated.getVatAmount());
        existing.setTotal(updated.getTotal());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return orderRepository.save(existing);
    }

    public void delete(Long id) {
        orderRepository.deleteById(id);
    }
}
