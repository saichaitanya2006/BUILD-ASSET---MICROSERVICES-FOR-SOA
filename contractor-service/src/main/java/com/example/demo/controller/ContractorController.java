package com.example.demo.controller;

import com.example.demo.entity.Contractor;
import com.example.demo.service.ContractorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contractors")
public class ContractorController {

    private final ContractorService contractorService;

    public ContractorController(ContractorService contractorService) {
        this.contractorService = contractorService;
    }

    @PostMapping
    public ResponseEntity<Contractor> createContractor(
            @RequestBody Contractor contractor) {

        Contractor saved = contractorService.create(contractor);

        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<Contractor>> getAllContractors() {

        return ResponseEntity.ok(
                contractorService.getAll()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Contractor> getContractorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                contractorService.getById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Contractor> updateContractor(
            @PathVariable Long id,
            @RequestBody Contractor contractor) {

        return ResponseEntity.ok(
                contractorService.update(id, contractor)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContractor(
            @PathVariable Long id) {

        contractorService.delete(id);

        return ResponseEntity.noContent().build();
    }
}