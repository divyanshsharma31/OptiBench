package com.optibench.controller;

import com.optibench.dto.ProjectAssignmentDTO;
import com.optibench.dto.ProjectDTO;
import com.optibench.model.enums.ProjectStatus;
import com.optibench.service.EmployeeService;
import com.optibench.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
@Tag(name = "Project Management", description = "APIs for managing projects")
public class ProjectController {
    
    private final ProjectService projectService;
    private final EmployeeService employeeService;
    
    public ProjectController(ProjectService projectService, EmployeeService employeeService) {
        this.projectService = projectService;
        this.employeeService = employeeService;
    }
    
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
    @Operation(summary = "Get all projects")
    public ResponseEntity<List<ProjectDTO>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
    @Operation(summary = "Get project by ID")
    public ResponseEntity<ProjectDTO> getProjectById(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }
    
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
    @Operation(summary = "Get projects by status")
    public ResponseEntity<List<ProjectDTO>> getProjectsByStatus(@PathVariable ProjectStatus status) {
        return ResponseEntity.ok(projectService.getProjectsByStatus(status));
    }
    
    @GetMapping("/open")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
    @Operation(summary = "Get open projects prioritized")
    public ResponseEntity<List<ProjectDTO>> getOpenProjects() {
        return ResponseEntity.ok(projectService.getOpenProjects());
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Create new project")
    public ResponseEntity<ProjectDTO> createProject(@RequestBody ProjectDTO projectDTO) {
        return ResponseEntity.ok(projectService.createProject(projectDTO));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Update project")
    public ResponseEntity<ProjectDTO> updateProject(@PathVariable UUID id, @RequestBody ProjectDTO projectDTO) {
        return ResponseEntity.ok(projectService.updateProject(id, projectDTO));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Delete project")
    public ResponseEntity<Void> deleteProject(@PathVariable UUID id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/{id}/assignments")
    @PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
    @Operation(summary = "Get assignments for a project")
    public ResponseEntity<List<ProjectAssignmentDTO>> getProjectAssignments(@PathVariable UUID id) {
        return ResponseEntity.ok(employeeService.getProjectAssignments(id));
    }
}
