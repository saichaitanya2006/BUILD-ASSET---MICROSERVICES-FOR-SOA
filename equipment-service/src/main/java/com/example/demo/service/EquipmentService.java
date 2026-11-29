package com.example.demo.service;

import com.example.demo.entity.Equipment;
import com.example.demo.entity.EquipmentStatus;
import com.example.demo.repository.EquipmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EquipmentService {

    private final EquipmentRepository repository;

    public EquipmentService(EquipmentRepository repository) {
        this.repository = repository;
    }

    public Equipment createEquipment(Equipment equipment) {

        if (equipment.getStatus() == null) {
            equipment.setStatus(EquipmentStatus.AVAILABLE);
        }

        return repository.save(equipment);
    }

    public List<Equipment> getAllEquipment() {
        return repository.findAll();
    }

    public Equipment getEquipmentById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Equipment not found with id: " + id
                        ));
    }

    public Equipment updateEquipment(
            Long id,
            Equipment equipment) {

        Equipment existing = getEquipmentById(id);

        existing.setName(equipment.getName());
        existing.setType(equipment.getType());
        existing.setModel(equipment.getModel());
        existing.setManufacturer(equipment.getManufacturer());
        existing.setRegistrationNumber(
                equipment.getRegistrationNumber()
        );
        existing.setDailyRate(equipment.getDailyRate());
        existing.setLocation(equipment.getLocation());

        if (equipment.getStatus() != null) {
            existing.setStatus(equipment.getStatus());
        }

        return repository.save(existing);
    }

    public Equipment updateStatus(
            Long id,
            EquipmentStatus status) {

        Equipment equipment = getEquipmentById(id);

        equipment.setStatus(status);

        return repository.save(equipment);
    }

    public void deleteEquipment(Long id) {

        Equipment equipment = getEquipmentById(id);

        repository.delete(equipment);
    }
}