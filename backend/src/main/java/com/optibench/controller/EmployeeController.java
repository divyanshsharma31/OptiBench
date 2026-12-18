package com.optibench.controller;

import com.optibench.dto.AssignmentResponseDTO;
import com.optibench.dto.EmployeeDTO;
import com.optibench.model.Employee;
import com.optibench.model.User;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.service.EmployeeService;
import com.optibench.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
@Tag(name = "Employee Management", description = "APIs for managing employees")
@PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
public class EmployeeController {
    
    private final EmployeeService employeeService;
    private final UserService userService;
    
    public EmployeeController(EmployeeService employeeService, UserService userService) {
        this.employeeService = employeeService;
        this.userService = userService;
    }
    
    @GetMapping
    @Operation(summary = "Get all employees")
    public ResponseEntity<List<EmployeeDTO>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get employee by ID")
    public ResponseEntity<EmployeeDTO> getEmployeeById(@PathVariable UUID id) {
        return ResponseEntity.ok(employeeService.getEmployeeById(id));
    }
    
    @GetMapping("/status/{status}")
    @Operation(summary = "Get employees by status")
    public ResponseEntity<List<EmployeeDTO>> getEmployeesByStatus(@PathVariable EmployeeStatus status) {
        return ResponseEntity.ok(employeeService.getEmployeesByStatus(status));
    }
    
    @GetMapping("/bench/available")
    @Operation(summary = "Get available bench employees")
    public ResponseEntity<List<EmployeeDTO>> getAvailableBenchEmployees() {
        return ResponseEntity.ok(employeeService.getAvailableBenchEmployees());
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Create new employee")
    public ResponseEntity<EmployeeDTO> createEmployee(@RequestBody EmployeeDTO employeeDTO) {
        return ResponseEntity.ok(employeeService.createEmployee(employeeDTO));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Update employee")
    public ResponseEntity<EmployeeDTO> updateEmployee(@PathVariable UUID id, @RequestBody EmployeeDTO employeeDTO) {
        return ResponseEntity.ok(employeeService.updateEmployee(id, employeeDTO));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Delete employee")
    public ResponseEntity<Void> deleteEmployee(@PathVariable UUID id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{id}/assign-project")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Assign project to employee")
    public ResponseEntity<AssignmentResponseDTO> assignProjectToEmployee(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> request) {
        String projectId = (String) request.get("projectId");
        String assignedBy = (String) request.get("assignedBy");
        boolean force = Boolean.TRUE.equals(request.get("force"));
        
        AssignmentResponseDTO result = employeeService.assignProjectToEmployee(id, UUID.fromString(projectId), assignedBy, force);
        return ResponseEntity.ok(result);
    }
    
    @PostMapping("/unassign/{assignmentId}")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Unassign employee from project")
    public ResponseEntity<Void> unassignEmployee(@PathVariable UUID assignmentId) {
        employeeService.unassignEmployee(assignmentId);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Get current employee's profile")
    public ResponseEntity<EmployeeDTO> getMyProfile() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("No employee record linked to this user");
        }
        return ResponseEntity.ok(employeeService.getEmployeeById(user.getEmployeeId()));
    }
    
    @GetMapping("/{id}/assignments")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Get employee's active assignments by ID")
    public ResponseEntity<List<com.optibench.dto.EmployeeAssignmentDTO>> getAssignmentsById(@PathVariable UUID id) {
        return ResponseEntity.ok(employeeService.getEmployeeAssignments(id));
    }
    
    @GetMapping("/me/assignments")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Get current employee's active assignments")
    public ResponseEntity<List<com.optibench.dto.EmployeeAssignmentDTO>> getMyAssignments() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("No employee record linked to this user");
        }
        return ResponseEntity.ok(employeeService.getEmployeeAssignments(user.getEmployeeId()));
    }
    
    @PostMapping("/me/skills")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Add a new skill to current employee's profile")
    public ResponseEntity<com.optibench.dto.EmployeeSkillDTO> addSkillToMyProfile(@RequestBody Map<String, Object> request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userService.getUserByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("No employee record linked to this user");
        }
        
        String skillIdStr = (String) request.get("skillId");
        Integer proficiencyLevel = (Integer) request.get("proficiencyLevel");
        String certificationUrl = (String) request.get("certificationUrl");
        
        return ResponseEntity.ok(employeeService.addSkillToMyProfile(
                user.getEmployeeId(), 
                UUID.fromString(skillIdStr), 
                proficiencyLevel, 
                certificationUrl));
    }
    
    @GetMapping("/skills/approvals")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Get pending skill approvals")
    public ResponseEntity<List<com.optibench.dto.EmployeeSkillDTO>> getPendingSkillApprovals() {
        return ResponseEntity.ok(employeeService.getPendingSkillApprovals());
    }
    
    @PutMapping("/skills/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER')")
    @Operation(summary = "Update skill approval status")
    public ResponseEntity<com.optibench.dto.EmployeeSkillDTO> updateSkillApprovalStatus(
            @PathVariable UUID id, 
            @RequestParam com.optibench.model.enums.SkillApprovalStatus status) {
        return ResponseEntity.ok(employeeService.updateSkillApprovalStatus(id, status));
    }
}
