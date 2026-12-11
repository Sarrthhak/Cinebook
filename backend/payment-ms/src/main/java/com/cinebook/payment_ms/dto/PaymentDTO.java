package com.cinebook.payment_ms.dto;

import java.time.LocalDateTime;

import com.cinebook.payment_ms.entity.Payment;
import com.cinebook.payment_ms.entity.PaymentStatus;
import com.cinebook.payment_ms.entity.PaymentMethod;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentDTO {
    private String paymentId;

    private Long bookingId;

    private Double amount;

    private String paymentReference;

    private PaymentMethod paymentMethod;

    private PaymentStatus paymentStatus;

    private LocalDateTime transactionTime;

    private String idempotencyKey;

    private Boolean isActive;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public Payment toEntity(){
        return new Payment(this.paymentId, this.bookingId, this.amount, this.paymentReference, this.paymentMethod, this.paymentStatus, this.transactionTime, this.idempotencyKey, this.isActive, this.createdAt, this.updatedAt);
    }
}
