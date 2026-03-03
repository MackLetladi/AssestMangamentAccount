package com.example.assestmangamentaccount.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "tbl_document_sequence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentSequence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "document_type", nullable = false)
    private String documentType;

    @NotBlank
    @Column(nullable = false)
    private String prefix;

    @Builder.Default
    @Column(name = "current_number", nullable = false)
    private Integer currentNumber = 0;

    @NotNull
    @Column(name = "seq_year", nullable = false)
    private Integer year;

    @Column(name = "number_format")
    private String format;
}
