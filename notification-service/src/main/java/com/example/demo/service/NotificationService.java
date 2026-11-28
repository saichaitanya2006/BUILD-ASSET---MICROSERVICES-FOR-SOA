
package com.example.demo.service;

import com.example.demo.entity.Notification;
import com.example.demo.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    public Notification getNotificationById(Long id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
    }

    public List<Notification> getNotificationsByContractorId(Long contractorId) {
        return notificationRepository.findByContractorId(contractorId);
    }

    public List<Notification> getNotificationsByRentalId(Long rentalId) {
        return notificationRepository.findByRentalId(rentalId);
    }

    public Notification updateNotification(Long id, Notification updatedNotification) {
        Notification existing = getNotificationById(id);

        existing.setContractorId(updatedNotification.getContractorId());
        existing.setRentalId(updatedNotification.getRentalId());
        existing.setMessage(updatedNotification.getMessage());
        existing.setNotificationType(updatedNotification.getNotificationType());
        existing.setStatus(updatedNotification.getStatus());

        return notificationRepository.save(existing);
    }

    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }
}
