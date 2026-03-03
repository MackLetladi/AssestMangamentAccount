package com.example.assestmangamentaccount.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "tbl_item_production")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItemProduction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", unique = true, nullable = false)
    private Product product;

    @Builder.Default
    @Column(name = "yield_quantity", precision = 10, scale = 2)
    private BigDecimal yieldQuantity = BigDecimal.ONE;

    @Builder.Default
    @Column(name = "batch_size")
    private Integer batchSize = 1;

    @Column(name = "production_time_minutes")
    private Integer productionTimeMinutes;

    @Column(columnDefinition = "TEXT")
    private String instructions;
}
