package com.example.demo.repository;

import com.example.demo.entity.Contractor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContractorRepository
        extends JpaRepository<Contractor, Long> {
}