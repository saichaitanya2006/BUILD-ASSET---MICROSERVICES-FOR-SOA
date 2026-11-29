package com.example.demo.service;

import com.example.demo.entity.Payment;
import com.example.demo.repository.PaymentRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${services.rental.url}")
    private String rentalUrl;

    @Value("${services.notification.url}")
    private String notificationUrl;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public Payment createPayment(Payment payment, String authorization) {

        if (payment.getRentalId() == null) {
            throw new RuntimeException("Rental ID is required");
        }

        if (payment.getContractorId() == null) {
            throw new RuntimeException("Contractor ID is required");
        }

        if (payment.getPaymentMethod() == null
                || payment.getPaymentMethod().isBlank()) {
            throw new RuntimeException("Payment method is required");
        }

        // 1. Fetch rental details from Rental Service
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.AUTHORIZATION, authorization);
        ResponseEntity<Map> rentalResponse = restTemplate.exchange(
                rentalUrl + payment.getRentalId(),
                HttpMethod.GET,
                new HttpEntity<>(headers),
                Map.class);
        Map<String, Object> rental = rentalResponse.getBody();

        if (rental == null) {
            throw new RuntimeException("Rental not found");
        }

        // 2. Check rental status
        String rentalStatus = String.valueOf(rental.get("status"));

        if (!"APPROVED".equalsIgnoreCase(rentalStatus)) {
            throw new RuntimeException(
                    "Payment is allowed only for APPROVED rentals"
            );
        }

        // 3. Check contractor ID
        Number rentalContractorId =
                (Number) rental.get("contractorId");

        if (rentalContractorId == null
                || rentalContractorId.longValue()
                != payment.getContractorId()) {
            throw new RuntimeException(
                    "Contractor ID does not match the rental"
            );
        }

        // 4. Get actual amount from Rental Service
        Number totalAmount = (Number) rental.get("totalAmount");

        if (totalAmount == null || totalAmount.doubleValue() <= 0) {
            throw new RuntimeException("Invalid rental amount");
        }

        payment.setAmount(totalAmount.doubleValue());

        // 5. Check for an existing successful payment
        List<Payment> existingPayments =
                paymentRepository.findByRentalId(payment.getRentalId());

        boolean alreadyPaid = existingPayments.stream()
                .anyMatch(p -> "SUCCESS".equalsIgnoreCase(
                        p.getPaymentStatus()));

        if (alreadyPaid) {
            throw new RuntimeException(
                    "This rental has already been paid"
            );
        }

        // 6. Simulated demo payment
        payment.setPaymentStatus("SUCCESS");

        Payment savedPayment = paymentRepository.save(payment);

        // 7. Send notification
        try {
            Map<String, Object> notification = Map.of(
                    "contractorId", savedPayment.getContractorId(),
                    "rentalId", savedPayment.getRentalId(),
                    "message", "Payment of ₹"
                            + savedPayment.getAmount()
                            + " for rental #"
                            + savedPayment.getRentalId()
                            + " was successfully recorded.",
                    "notificationType", "PAYMENT",
                    "status", "SENT"
            );

            restTemplate.postForObject(
                    notificationUrl,
                    new HttpEntity<>(notification, headers),
                    Map.class
            );

        } catch (Exception e) {
            System.err.println(
                    "Payment saved, but notification failed: "
                            + e.getMessage()
            );
        }

        return savedPayment;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Payment not found"));
    }

    public List<Payment> getPaymentsByRentalId(Long rentalId) {
        return paymentRepository.findByRentalId(rentalId);
    }

    public Payment updatePayment(Long id, Payment updatedPayment) {

        Payment existing = getPaymentById(id);

        existing.setRentalId(updatedPayment.getRentalId());
        existing.setContractorId(updatedPayment.getContractorId());
        existing.setAmount(updatedPayment.getAmount());
        existing.setPaymentMethod(updatedPayment.getPaymentMethod());
        existing.setPaymentStatus(updatedPayment.getPaymentStatus());

        return paymentRepository.save(existing);
    }

    public void deletePayment(Long id) {
        paymentRepository.deleteById(id);
    }
}