package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.InvoiceStatus;
import com.example.assestmangamentaccount.enums.PaymentStatus;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.Invoice;
import com.example.assestmangamentaccount.model.Payment;
import com.example.assestmangamentaccount.repository.InvoiceRepository;
import com.example.assestmangamentaccount.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final DocumentSequenceService documentSequenceService;

    public List<Payment> findAll() {
        return paymentRepository.findAll();
    }

    public Payment findById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", id));
    }

    public List<Payment> findByInvoice(Long invoiceId) {
        return paymentRepository.findByInvoiceId(invoiceId);
    }

    public List<Payment> findByCustomer(Long customerId) {
        return paymentRepository.findByCustomerId(customerId);
    }

    public Payment create(Payment payment) {
        payment.setPaymentNumber(documentSequenceService.generateNumber("PAY", "PAY"));
        if (payment.getStatus() == null) {
            payment.setStatus(PaymentStatus.PENDING);
        }
        Payment saved = paymentRepository.save(payment);

        if (payment.getStatus() == PaymentStatus.CONFIRMED) {
            updateInvoiceBalance(payment.getInvoice().getId(), payment.getAmount());
        }

        return saved;
    }

    public Payment confirm(Long id) {
        Payment payment = findById(id);
        payment.setStatus(PaymentStatus.CONFIRMED);
        Payment saved = paymentRepository.save(payment);
        updateInvoiceBalance(payment.getInvoice().getId(), payment.getAmount());
        return saved;
    }

    private void updateInvoiceBalance(Long invoiceId, BigDecimal paymentAmount) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", invoiceId));

        BigDecimal newPaidAmount = invoice.getPaidAmount().add(paymentAmount);
        invoice.setPaidAmount(newPaidAmount);
        invoice.setBalance(invoice.getTotal().subtract(newPaidAmount));

        if (invoice.getBalance().compareTo(BigDecimal.ZERO) <= 0) {
            invoice.setStatus(InvoiceStatus.PAID);
            invoice.setBalance(BigDecimal.ZERO);
        } else {
            invoice.setStatus(InvoiceStatus.PARTIAL);
        }

        invoiceRepository.save(invoice);
    }

    public void delete(Long id) {
        paymentRepository.deleteById(id);
    }
}
