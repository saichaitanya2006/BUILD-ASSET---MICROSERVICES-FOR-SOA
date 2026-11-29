package com.example.demo.repository;

import com.example.demo.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EquipmentRepository
        extends JpaRepository<Equipment, Long> {

    Optional<Equipment> findByRegistrationNumber(
            String registrationNumber
    );
}