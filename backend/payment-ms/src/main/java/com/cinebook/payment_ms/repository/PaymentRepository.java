package com.cinebook.payment_ms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cinebook.payment_ms.entity.Payment;
import com.cinebook.payment_ms.entity.PaymentStatus;

public interface PaymentRepository extends JpaRepository<Payment, String> {
    Optional<Payment> findByIdempotencyKey(String idempotencyKey);

    List<Payment> findByBookingId(Long bookingId);

    Optional<Payment> findByPaymentReference(String paymentReference);

    List<Payment> findByPaymentStatus(PaymentStatus paymentStatus);
}
