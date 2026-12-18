package com.optibench.controller;

import com.optibench.dto.PerformanceAnalysisDTO;
import com.optibench.dto.PerformanceMetricsDTO;
import com.optibench.dto.PerformanceRecordDTO;
import com.optibench.service.PerformanceAnalysisService;
import com.optibench.service.PerformanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/performance")
@CrossOrigin(origins = "*")
@Tag(name = "Performance Analysis", description = "AI-powered employee performance analysis")
public class PerformanceController {

    private final PerformanceService performanceService;
    private final PerformanceAnalysisService performanceAnalysisService;
    private final com.optibench.service.UserService userService;

    public PerformanceController(PerformanceService performanceService,
                                 PerformanceAnalysisService performanceAnalysisService,
                                 com.optibench.service.UserService userService) {
        this.performanceService = performanceService;
        this.performanceAnalysisService = performanceAnalysisService;
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Get all performance records")
    public ResponseEntity<List<PerformanceRecordDTO>> getAllRecords() {
        return ResponseEntity.ok(performanceService.getAllRecords());
    }

    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Get performance records for an employee")
    public ResponseEntity<List<PerformanceRecordDTO>> getRecordsByEmployee(@PathVariable UUID employeeId) {
        return ResponseEntity.ok(performanceService.getRecordsByEmployee(employeeId));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('EMPLOYEE')")
    @Operation(summary = "Get current employee's performance records")
    public ResponseEntity<List<PerformanceRecordDTO>> getMyRecords() {
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        com.optibench.model.User user = userService.getUserByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("No employee record linked to this user");
        }
        return ResponseEntity.ok(performanceService.getRecordsByEmployee(user.getEmployeeId()));
    }

    @PostMapping("/records")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Create a performance record")
    public ResponseEntity<PerformanceRecordDTO> createRecord(@RequestBody PerformanceRecordDTO dto) {
        return ResponseEntity.ok(performanceService.createRecord(dto));
    }

    @PostMapping("/employee/{employeeId}/analyze")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "AI-analyze employee performance from stored records")
    public ResponseEntity<PerformanceAnalysisDTO> analyzeEmployee(@PathVariable UUID employeeId) {
        return ResponseEntity.ok(performanceAnalysisService.analyzeEmployee(employeeId));
    }

    @PostMapping("/employee/{employeeId}/analyze/custom")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "AI-analyze with custom metrics (ad-hoc)")
    public ResponseEntity<PerformanceAnalysisDTO> analyzeCustom(
            @PathVariable UUID employeeId,
            @RequestBody PerformanceMetricsDTO metrics) {
        return ResponseEntity.ok(performanceAnalysisService.analyzeMetrics(employeeId, metrics));
    }

    @GetMapping("/ai-status")
    @PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
    @Operation(summary = "Check if Gemini AI is configured")
    public ResponseEntity<Map<String, Object>> aiStatus(
            com.optibench.service.GeminiAnalysisService geminiAnalysisService) {
        return ResponseEntity.ok(Map.of(
                "geminiConfigured", geminiAnalysisService.isConfigured(),
                "fallbackMode", !geminiAnalysisService.isConfigured() ? "LOCAL" : "GEMINI"
        ));
    }
}
