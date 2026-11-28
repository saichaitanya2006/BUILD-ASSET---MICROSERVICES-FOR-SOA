package com.example.demo.controller;

import com.example.demo.entity.Rental;
import com.example.demo.entity.RentalStatus;
import com.example.demo.service.RentalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @PostMapping
    public ResponseEntity<Rental> createRental(
            @RequestBody Rental rental) {

        return ResponseEntity.ok(
                rentalService.createRental(rental));
    }

    @GetMapping
    public ResponseEntity<List<Rental>> getAllRentals() {

        return ResponseEntity.ok(
                rentalService.getAllRentals());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Rental> getRentalById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                rentalService.getRentalById(id));
    }

    @GetMapping("/contractor/{contractorId}")
    public ResponseEntity<List<Rental>> getByContractor(
            @PathVariable Long contractorId) {

        return ResponseEntity.ok(
                rentalService.getByContractor(contractorId));
    }

    @GetMapping("/equipment/{equipmentId}")
    public ResponseEntity<List<Rental>> getByEquipment(
            @PathVariable Long equipmentId) {

        return ResponseEntity.ok(
                rentalService.getByEquipment(equipmentId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Rental> updateStatus(
            @PathVariable Long id,
            @RequestParam RentalStatus status) {

        return ResponseEntity.ok(
                rentalService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRental(
            @PathVariable Long id) {

        rentalService.deleteRental(id);

        return ResponseEntity.noContent().build();
    }
}