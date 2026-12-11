package com.cinebook.payment_ms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cinebook.payment_ms.client.BookingFeign;
import com.cinebook.payment_ms.dto.BookingDTO;
import com.cinebook.payment_ms.dto.PaymentDTO;
import com.cinebook.payment_ms.entity.Payment;
import com.cinebook.payment_ms.entity.PaymentStatus;
import com.cinebook.payment_ms.exception.CineBookException;
import com.cinebook.payment_ms.repository.PaymentRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {
    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingFeign bookingFeign;

    @Override
    public PaymentDTO processPayment(PaymentDTO paymentDTO) throws CineBookException {

        if (paymentDTO.getBookingId() == null) {
            throw new CineBookException("INVALID_BOOKING_ID");
        }

        if (paymentDTO.getAmount() == null || paymentDTO.getAmount() <= 0) {
            throw new CineBookException("PAYMENT_CANNOT_BE_ZERO_OR_NEGATIVE");
        }

        // Verify booking exists
        BookingDTO booking = null;
        try {
            booking = bookingFeign.getBooking(paymentDTO.getBookingId());
        } catch (Exception e) {
            throw new CineBookException("BOOKING_DOESNOT_EXIST");
        }

        if (booking == null) {
            throw new CineBookException("BOOKING_DOESNOT_EXIST");
        }

        // Check if cancelled
        if ("CANCELLED".equalsIgnoreCase(booking.getBookingStatus())) {
            throw new CineBookException("BOOKING_ALREADY_CANCELLED");
        }

        // Check amount match
        if (Math.abs(booking.getTotalAmount() - paymentDTO.getAmount()) > 0.01) {
            throw new CineBookException("INVALID_PAYMENT_AMOUNT");
        }

        // Generate idempotency key if frontend didn't send one
        if (paymentDTO.getIdempotencyKey() == null
                || paymentDTO.getIdempotencyKey().isBlank()) {

            paymentDTO.setIdempotencyKey(UUID.randomUUID().toString());
        }

        // Check duplicate request
        Optional<Payment> existing = paymentRepository.findByIdempotencyKey(
                paymentDTO.getIdempotencyKey());

        if (existing.isPresent()) {
            return existing.get().toDTO();
        }

        LocalDateTime now = LocalDateTime.now();

        paymentDTO.setPaymentStatus(PaymentStatus.PENDING);

        paymentDTO.setCreatedAt(now);
        paymentDTO.setUpdatedAt(now);
        paymentDTO.setTransactionTime(now);
        paymentDTO.setIsActive(true);

        paymentDTO.setPaymentReference(
                "PAY-" +
                        System.currentTimeMillis());

        // Simulate successful payment
        paymentDTO.setPaymentStatus(PaymentStatus.SUCCESS);

        Payment payment = paymentDTO.toEntity();

        Payment saved = paymentRepository.save(payment);

        return saved.toDTO();
    }

    @Override
    public PaymentDTO getPaymentById(String paymentId) throws CineBookException {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new CineBookException("PAYMENT_DOESNOT_EXIST"));
        return payment.toDTO();
    }

    @Override
    public List<PaymentDTO> getPaymentsByBooking(Long bookingId) throws CineBookException {
        List<Payment> payments = paymentRepository.findByBookingId(bookingId);
        return payments.stream().map(payment -> payment.toDTO()).toList();
    }

    @Override
    public List<PaymentDTO> getAllPayments() throws CineBookException {
        List<Payment> payments = paymentRepository.findAll();
        return payments.stream().map(payment -> payment.toDTO()).toList();
    }

    @Override
    public String refundPayment(String paymentId) throws CineBookException {
        Optional<Payment> payement = paymentRepository.findById(paymentId);
        if (payement.isEmpty()) {
            throw new CineBookException("PAYMENT_DOESNOT_EXIST");
        }
        if (payement.get().getPaymentStatus() == PaymentStatus.REFUNDED
                || payement.get().getPaymentStatus() == PaymentStatus.FAILED) {
            throw new CineBookException("PAYMENT_CANNOT_BE_REFUNDED");
        }
        payement.get().setPaymentStatus(PaymentStatus.REFUNDED);
        payement.get().setUpdatedAt(LocalDateTime.now());
        paymentRepository.save(payement.get());
        return "PAYMENT_REFUNDED";
    }

    @Override
    public PaymentDTO markPaymentSuccess(String paymentId) throws CineBookException {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new CineBookException("PAYMENT_DOESNOT_EXIST"));
        payment.setPaymentStatus(PaymentStatus.SUCCESS);
        payment.setUpdatedAt(LocalDateTime.now());
        paymentRepository.save(payment);
        return payment.toDTO();
    }

    @Override
    public PaymentDTO markPaymentFailed(String paymentId) throws CineBookException {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new CineBookException("PAYMENT_DOESNOT_EXIST"));
        payment.setPaymentStatus(PaymentStatus.FAILED);
        payment.setUpdatedAt(LocalDateTime.now());
        paymentRepository.save(payment);
        return payment.toDTO();
    }

}
