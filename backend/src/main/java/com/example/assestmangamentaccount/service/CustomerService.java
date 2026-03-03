package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Customer;
import com.example.assestmangamentaccount.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public List<Customer> findAll() {
        return customerRepository.findAll();
    }

    public List<Customer> findActive() {
        return customerRepository.findByIsActiveTrue();
    }

    public Customer findById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }

    public List<Customer> search(String query) {
        return customerRepository.findByNameContainingIgnoreCaseOrSurnameContainingIgnoreCase(query, query);
    }

    public Customer create(Customer customer) {
        return customerRepository.save(customer);
    }

    public Customer update(Long id, Customer updated) {
        Customer existing = findById(id);
        existing.setName(updated.getName());
        existing.setSurname(updated.getSurname());
        existing.setContactPerson(updated.getContactPerson());
        existing.setType(updated.getType());
        existing.setIdNumber(updated.getIdNumber());
        existing.setRegNumber(updated.getRegNumber());
        existing.setCreditLimit(updated.getCreditLimit());
        existing.setPaymentTerms(updated.getPaymentTerms());
        existing.setPhoneNumber1(updated.getPhoneNumber1());
        existing.setPhoneNumber2(updated.getPhoneNumber2());
        existing.setAddressPostal(updated.getAddressPostal());
        existing.setAddressPhysical(updated.getAddressPhysical());
        existing.setAddressEmail(updated.getAddressEmail());
        existing.setNotes(updated.getNotes());
        existing.setVatNumber(updated.getVatNumber());
        existing.setTaxNumber(updated.getTaxNumber());
        existing.setIsActive(updated.getIsActive());
        return customerRepository.save(existing);
    }

    public void delete(Long id) {
        Customer customer = findById(id);
        customer.setIsActive(false);
        customerRepository.save(customer);
    }
}
