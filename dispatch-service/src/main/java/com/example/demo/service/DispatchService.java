package com.example.demo.service;

import com.example.demo.entity.Dispatch;
import com.example.demo.entity.DispatchStatus;
import com.example.demo.repository.DispatchRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DispatchService {

    private final DispatchRepository repository;

    public DispatchService(DispatchRepository repository) {
        this.repository = repository;
    }

    public Dispatch createDispatch(Dispatch dispatch) {

        if (dispatch.getStatus() == null) {
            dispatch.setStatus(DispatchStatus.CREATED);
        }

        if (dispatch.getDispatchDate() == null) {
            dispatch.setDispatchDate(LocalDateTime.now());
        }

        return repository.save(dispatch);
    }

    public List<Dispatch> getAllDispatches() {
        return repository.findAll();
    }

    public Dispatch getDispatchById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Dispatch not found with id: " + id
                        ));
    }

    public List<Dispatch> getByEquipment(Long equipmentId) {
        return repository.findByEquipmentId(equipmentId);
    }

    public List<Dispatch> getByContractor(Long contractorId) {
        return repository.findByContractorId(contractorId);
    }

    public List<Dispatch> getByRental(Long rentalId) {
        return repository.findByRentalId(rentalId);
    }

    public Dispatch updateStatus(
            Long id,
            DispatchStatus status) {

        Dispatch dispatch = getDispatchById(id);

        dispatch.setStatus(status);

        if (status == DispatchStatus.DELIVERED) {
            dispatch.setDeliveryDate(LocalDateTime.now());
        }

        if (status == DispatchStatus.RETURNED) {
            dispatch.setDeliveryDate(LocalDateTime.now());
        }

        return repository.save(dispatch);
    }

    public void deleteDispatch(Long id) {

        Dispatch dispatch = getDispatchById(id);

        repository.delete(dispatch);
    }
}