package com.example.demo.controller;

import com.example.demo.entity.Payment;
import com.example.demo.service.PaymentService;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    // Constructor
    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // CREATE PAYMENT
    @PostMapping
    public Payment createPayment(
            @RequestBody Payment payment,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        return paymentService.createPayment(payment, authorization);
    }

    // GET ALL PAYMENTS
    @GetMapping
    public List<Payment> getAllPayments() {
        return paymentService.getAllPayments();
    }

    // GET PAYMENT BY ID
    @GetMapping("/{id}")
    public Payment getPaymentById(@PathVariable Long id) {
        return paymentService.getPaymentById(id);
    }

    // GET PAYMENTS BY RENTAL ID
    @GetMapping("/rental/{rentalId}")
    public List<Payment> getPaymentsByRentalId(
            @PathVariable Long rentalId) {
        return paymentService.getPaymentsByRentalId(rentalId);
    }

    // UPDATE PAYMENT
    @PutMapping("/{id}")
    public Payment updatePayment(
            @PathVariable Long id,
            @RequestBody Payment payment) {
        return paymentService.updatePayment(id, payment);
    }

    // DELETE PAYMENT
    @DeleteMapping("/{id}")
    public String deletePayment(@PathVariable Long id) {
        paymentService.deletePayment(id);
        return "Payment deleted successfully";
    }
}