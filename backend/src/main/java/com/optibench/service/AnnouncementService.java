package com.optibench.service;

import com.optibench.model.Announcement;
import com.optibench.model.Employee;
import com.optibench.model.User;
import com.optibench.repository.AnnouncementRepository;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository, 
                               UserRepository userRepository, 
                               EmployeeRepository employeeRepository) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    public Announcement createAnnouncement(UUID authorUserId, String title, String content) {
        User user = userRepository.findById(authorUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String authorName = "Admin";
        if (user.getEmployeeId() != null) {
            Employee employee = employeeRepository.findById(user.getEmployeeId()).orElse(null);
            if (employee != null) {
                authorName = employee.getName();
            }
        }

        Announcement announcement = new Announcement();
        announcement.setTitle(title);
        announcement.setContent(content);
        announcement.setAuthorId(authorUserId);
        announcement.setAuthorName(authorName);
        
        return announcementRepository.save(announcement);
    }

    public List<Announcement> getAnnouncements() {
        return announcementRepository.findAllByOrderByCreatedAtDesc();
    }

    public long getUnreadCount(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        LocalDateTime date = user.getLastReadAnnouncementsAt();
        if (date == null) {
            date = user.getCreatedAt();
        }
        
        return announcementRepository.countByCreatedAtAfter(date);
    }

    public void markAsRead(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setLastReadAnnouncementsAt(LocalDateTime.now());
        userRepository.save(user);
    }
}
