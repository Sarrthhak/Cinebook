package com.cinebook.payment_ms.service;

import java.util.List;

import com.cinebook.payment_ms.dto.PaymentDTO;
import com.cinebook.payment_ms.exception.CineBookException;

public interface PaymentService {
    PaymentDTO processPayment(PaymentDTO paymentDTO)
            throws CineBookException;

    PaymentDTO getPaymentById(String paymentId)
            throws CineBookException;

    List<PaymentDTO> getPaymentsByBooking(Long bookingId)
            throws CineBookException;

    List<PaymentDTO> getAllPayments()
            throws CineBookException;

    String refundPayment(String paymentId)
            throws CineBookException;

    PaymentDTO markPaymentSuccess(String paymentId) throws CineBookException;

    PaymentDTO markPaymentFailed(String paymentId) throws CineBookException;
}
