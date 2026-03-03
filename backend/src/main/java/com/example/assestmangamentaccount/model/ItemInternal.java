package com.example.assestmangamentaccount.model;

import com.example.assestmangamentaccount.enums.ConsumptionType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "tbl_item_internal")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItemInternal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", unique = true, nullable = false)
    private Product product;

    private String department;

    @Column(name = "budget_code")
    private String budgetCode;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "consumption_type", nullable = false)
    private ConsumptionType consumptionType;

    @Column(name = "max_monthly_usage")
    private Integer maxMonthlyUsage;
}
