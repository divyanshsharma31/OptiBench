package com.optibench.controller;

import com.optibench.model.Announcement;
import com.optibench.model.User;
import com.optibench.repository.UserRepository;
import com.optibench.service.AnnouncementService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;
    private final UserRepository userRepository;

    public AnnouncementController(AnnouncementService announcementService, UserRepository userRepository) {
        this.announcementService = announcementService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<Announcement>> getAnnouncements() {
        return ResponseEntity.ok(announcementService.getAnnouncements());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    public ResponseEntity<Announcement> createAnnouncement(@RequestBody Map<String, String> payload) {
        User currentUser = getCurrentUser();
        String title = payload.get("title");
        String content = payload.get("content");
        
        Announcement announcement = announcementService.createAnnouncement(currentUser.getId(), title, content);
        return ResponseEntity.ok(announcement);
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        User currentUser = getCurrentUser();
        long count = announcementService.getUnreadCount(currentUser.getId());
        return ResponseEntity.ok(Map.of("count", count));
    }

    @PostMapping("/mark-read")
    public ResponseEntity<Map<String, Boolean>> markAsRead() {
        User currentUser = getCurrentUser();
        announcementService.markAsRead(currentUser.getId());
        return ResponseEntity.ok(Map.of("success", true));
    }
}
