package com.example.assestmangamentaccount.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tbl_customer")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    private String surname;

    @Column(name = "contact_person")
    private String contactPerson;

    private String type;

    @Column(name = "id_number")
    private String idNumber;

    @Column(name = "reg_number")
    private String regNumber;

    @Column(name = "credit_limit", precision = 12, scale = 2)
    private BigDecimal creditLimit;

    @Builder.Default
    @Column(name = "payment_terms")
    private Integer paymentTerms = 30;

    @Column(name = "phone_number1")
    private String phoneNumber1;

    @Column(name = "phone_number2")
    private String phoneNumber2;

    @Column(name = "address_postal")
    private String addressPostal;

    @Column(name = "address_physical")
    private String addressPhysical;

    @Column(name = "address_email")
    private String addressEmail;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "vat_number")
    private String vatNumber;

    @Column(name = "tax_number")
    private String taxNumber;

    @Builder.Default
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_date", updatable = false)
    private LocalDateTime createdDate;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private Long createdBy;
}
