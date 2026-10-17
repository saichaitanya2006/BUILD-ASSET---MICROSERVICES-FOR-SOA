package com.example.demo.service;

import com.example.demo.entity.Rental;
import com.example.demo.entity.RentalStatus;
import com.example.demo.repository.RentalRepository;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class RentalService {

    private final RentalRepository repository;

    public RentalService(RentalRepository repository) {
        this.repository = repository;
    }

    public Rental createRental(Rental rental) {

        if (rental.getStartDate() == null ||
                rental.getEndDate() == null) {

            throw new RuntimeException(
                    "Start date and end date are required");
        }

        if (rental.getEndDate().isBefore(rental.getStartDate())) {

            throw new RuntimeException(
                    "End date cannot be before start date");
        }

        long days = ChronoUnit.DAYS.between(
                rental.getStartDate(),
                rental.getEndDate());

        if (days == 0) {
            days = 1;
        }

        rental.setDurationDays(days);

        if (rental.getDailyRate() == null) {
            throw new RuntimeException("Daily rate is required");
        }

        rental.setTotalAmount(
                days * rental.getDailyRate());

        if (rental.getStatus() == null) {
            rental.setStatus(RentalStatus.BOOKED);
        }

        return repository.save(rental);
    }

    public List<Rental> getAllRentals() {
        return repository.findAll();
    }

    public Rental getRentalById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Rental not found with id: " + id));
    }

    public List<Rental> getByContractor(Long contractorId) {
        return repository.findByContractorId(contractorId);
    }

    public List<Rental> getByEquipment(Long equipmentId) {
        return repository.findByEquipmentId(equipmentId);
    }

    public Rental updateStatus(
            Long id,
            RentalStatus status) {

        Rental rental = getRentalById(id);

        rental.setStatus(status);

        return repository.save(rental);
    }

    public void deleteRental(Long id) {

        Rental rental = getRentalById(id);

        repository.delete(rental);
    }
}