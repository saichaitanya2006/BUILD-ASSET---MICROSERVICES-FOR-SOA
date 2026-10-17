package com.example.demo.repository;

import com.example.demo.entity.Dispatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DispatchRepository
        extends JpaRepository<Dispatch, Long> {

    List<Dispatch> findByEquipmentId(Long equipmentId);

    List<Dispatch> findByContractorId(Long contractorId);

    List<Dispatch> findByRentalId(Long rentalId);
}