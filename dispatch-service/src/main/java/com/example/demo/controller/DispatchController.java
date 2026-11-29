package com.example.demo.controller;

import com.example.demo.entity.Dispatch;
import com.example.demo.entity.DispatchStatus;
import com.example.demo.service.DispatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dispatches")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping
    public ResponseEntity<Dispatch> createDispatch(
            @RequestBody Dispatch dispatch) {

        return ResponseEntity.ok(
                dispatchService.createDispatch(dispatch)
        );
    }

    @GetMapping
    public ResponseEntity<List<Dispatch>> getAllDispatches() {

        return ResponseEntity.ok(
                dispatchService.getAllDispatches()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Dispatch> getDispatchById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                dispatchService.getDispatchById(id)
        );
    }

    @GetMapping("/equipment/{equipmentId}")
    public ResponseEntity<List<Dispatch>> getByEquipment(
            @PathVariable Long equipmentId) {

        return ResponseEntity.ok(
                dispatchService.getByEquipment(equipmentId)
        );
    }

    @GetMapping("/contractor/{contractorId}")
    public ResponseEntity<List<Dispatch>> getByContractor(
            @PathVariable Long contractorId) {

        return ResponseEntity.ok(
                dispatchService.getByContractor(contractorId)
        );
    }

    @GetMapping("/rental/{rentalId}")
    public ResponseEntity<List<Dispatch>> getByRental(
            @PathVariable Long rentalId) {

        return ResponseEntity.ok(
                dispatchService.getByRental(rentalId)
        );
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Dispatch> updateStatus(
            @PathVariable Long id,
            @RequestParam DispatchStatus status) {

        return ResponseEntity.ok(
                dispatchService.updateStatus(id, status)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDispatch(
            @PathVariable Long id) {

        dispatchService.deleteDispatch(id);

        return ResponseEntity.noContent().build();
    }
}