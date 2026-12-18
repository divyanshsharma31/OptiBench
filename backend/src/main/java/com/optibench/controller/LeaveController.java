package com.optibench.controller;

import com.optibench.model.LeaveRequest;
import com.optibench.model.User;
import com.optibench.model.enums.LeaveStatus;
import com.optibench.repository.UserRepository;
import com.optibench.service.LeaveService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "*")
@Tag(name = "Leave Management", description = "Endpoints for leave requests and approvals")
public class LeaveController {

    private final LeaveService leaveService;
    private final UserRepository userRepository;

    public LeaveController(LeaveService leaveService, UserRepository userRepository) {
        this.leaveService = leaveService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"));
    }

    public static class LeaveRequestPayload {
        public LocalDate startDate;
        public LocalDate endDate;
        public String reason;
    }

    @PostMapping
    public LeaveRequest createLeaveRequest(@RequestBody LeaveRequestPayload payload) {
        User currentUser = getCurrentUser();
        return leaveService.createLeaveRequest(currentUser.getId(), payload.startDate, payload.endDate, payload.reason);
    }

    @GetMapping("/me")
    public List<LeaveRequest> getMyLeaves() {
        User currentUser = getCurrentUser();
        return leaveService.getMyLeaves(currentUser.getId());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    public List<Map<String, Object>> getAllLeavesWithEmployeeDetails() {
        return leaveService.getAllLeavesWithEmployeeDetails();
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    public LeaveRequest updateStatus(@PathVariable UUID id, @RequestParam LeaveStatus status) {
        return leaveService.updateStatus(id, status);
    }
}
