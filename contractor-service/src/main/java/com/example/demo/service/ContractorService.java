package com.example.demo.service;

import com.example.demo.entity.Contractor;
import com.example.demo.repository.ContractorRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContractorService {

    private final ContractorRepository repository;

    public ContractorService(ContractorRepository repository) {
        this.repository = repository;
    }

    public Contractor create(Contractor contractor) {
        return repository.save(contractor);
    }

    public List<Contractor> getAll() {
        return repository.findAll();
    }

    public Contractor getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Contractor not found with id: " + id
                        ));
    }

    public Contractor update(
            Long id,
            Contractor contractor) {

        Contractor existing = getById(id);

        existing.setName(contractor.getName());
        existing.setEmail(contractor.getEmail());
        existing.setPhone(contractor.getPhone());
        existing.setCompany(contractor.getCompany());
        existing.setAddress(contractor.getAddress());

        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}