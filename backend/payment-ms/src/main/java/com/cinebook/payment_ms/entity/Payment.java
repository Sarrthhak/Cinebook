package com.cinebook.payment_ms.entity;

import java.time.LocalDateTime;

import com.cinebook.payment_ms.dto.PaymentDTO;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String paymentId;

    private Long bookingId;

    private Double amount;

    private String paymentReference;

    @Enumerated(EnumType.STRING)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    private LocalDateTime transactionTime;

    private String idempotencyKey;

    private Boolean isActive;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public PaymentDTO toDTO(){
        return new PaymentDTO(this.paymentId, this.bookingId, this.amount, this.paymentReference, this.paymentMethod, this.paymentStatus, this.transactionTime, this.idempotencyKey, this.isActive, this.createdAt, this.updatedAt);
    }
}
