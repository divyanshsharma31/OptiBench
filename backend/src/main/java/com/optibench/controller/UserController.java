package com.optibench.controller;

import com.optibench.model.User;
import com.optibench.model.enums.UserRole;
import com.optibench.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
@Tag(name = "User Management", description = "APIs for managing user accounts")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Get all users")
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {
        List<UserResponseDTO> users = userService.getAllUsers().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Create a new user account")
    public ResponseEntity<Map<String, String>> createUser(@RequestBody CreateUserRequest request) {
        String tempPassword = userService.createUser(request.getEmail(), request.getRole(), null);
        return ResponseEntity.ok(Map.of(
                "email", request.getEmail(),
                "temporaryPassword", tempPassword,
                "message", "User created successfully. Password expires in 24 hours."
        ));
    }

    @PostMapping("/{id}/regenerate-password")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Regenerate password for a user")
    public ResponseEntity<Map<String, String>> regeneratePassword(@PathVariable UUID id) {
        String tempPassword = userService.regeneratePassword(id);
        return ResponseEntity.ok(Map.of(
                "temporaryPassword", tempPassword,
                "message", "Password regenerated. Expires in 24 hours."
        ));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a user account")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private UserResponseDTO mapToResponseDTO(User user) {
        return new UserResponseDTO(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.isMustChangePassword(),
                user.isEnabled(),
                user.getEmployeeId(),
                user.getCreatedAt()
        );
    }

    // Inner DTOs

    public static class UserResponseDTO {
        private UUID id;
        private String email;
        private UserRole role;
        private boolean mustChangePassword;
        private boolean enabled;
        private UUID employeeId;
        private LocalDateTime createdAt;

        public UserResponseDTO() {}

        public UserResponseDTO(UUID id, String email, UserRole role, boolean mustChangePassword,
                               boolean enabled, UUID employeeId, LocalDateTime createdAt) {
            this.id = id;
            this.email = email;
            this.role = role;
            this.mustChangePassword = mustChangePassword;
            this.enabled = enabled;
            this.employeeId = employeeId;
            this.createdAt = createdAt;
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public UserRole getRole() { return role; }
        public void setRole(UserRole role) { this.role = role; }
        public boolean isMustChangePassword() { return mustChangePassword; }
        public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public UUID getEmployeeId() { return employeeId; }
        public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class CreateUserRequest {
        private String email;
        private UserRole role;

        public CreateUserRequest() {}

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public UserRole getRole() { return role; }
        public void setRole(UserRole role) { this.role = role; }
    }
}
