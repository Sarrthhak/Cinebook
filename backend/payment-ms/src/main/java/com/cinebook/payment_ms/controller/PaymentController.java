package com.cinebook.payment_ms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cinebook.payment_ms.dto.PaymentDTO;
import com.cinebook.payment_ms.exception.CineBookException;
import com.cinebook.payment_ms.service.PaymentService;

@RestController
@RequestMapping("/cinebook/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<PaymentDTO> processPayment(@RequestBody PaymentDTO paymentDTO)
            throws CineBookException {

        return new ResponseEntity<>(
                paymentService.processPayment(paymentDTO),
                HttpStatus.CREATED);
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentDTO> getPaymentById(
            @PathVariable String paymentId)
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.getPaymentById(paymentId));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<List<PaymentDTO>> getPaymentsByBooking(
            @PathVariable Long bookingId)
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.getPaymentsByBooking(bookingId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<PaymentDTO>> getAllPayments()
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.getAllPayments());
    }

    @PutMapping("/refund/{paymentId}")
    public ResponseEntity<String> refundPayment(
            @PathVariable String paymentId)
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.refundPayment(paymentId));
    }

    // Simulate successful payment
    @PutMapping("/success/{paymentId}")
    public ResponseEntity<PaymentDTO> markSuccess(
            @PathVariable String paymentId)
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.markPaymentSuccess(paymentId));
    }

    // Simulate failed payment
    @PutMapping("/failed/{paymentId}")
    public ResponseEntity<PaymentDTO> markFailed(
            @PathVariable String paymentId)
            throws CineBookException {

        return ResponseEntity.ok(
                paymentService.markPaymentFailed(paymentId));
    }
}