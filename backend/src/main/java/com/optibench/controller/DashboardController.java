package com.optibench.controller;

import com.optibench.dto.*;
import com.optibench.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
@Tag(name = "Dashboard", description = "Dashboard analytics and insights")
@PreAuthorize("hasAnyRole('ADMIN','HR_MANAGER','RESOURCE_MANAGER')")
public class DashboardController {
    
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Get dashboard summary metrics")
    public ResponseEntity<DashboardSummaryDTO> getDashboardSummary() {
        return ResponseEntity.ok(dashboardService.getDashboardSummary());
    }

    @GetMapping("/employees-attention")
    @Operation(summary = "Get employees requiring attention")
    public ResponseEntity<List<EmployeeAttentionDTO>> getEmployeesRequiringAttention() {
        return ResponseEntity.ok(dashboardService.getEmployeesRequiringAttention());
    }

    @GetMapping("/bench-aging")
    @Operation(summary = "Get bench aging statistics")
    public ResponseEntity<BenchAgingDTO> getBenchAging() {
        return ResponseEntity.ok(dashboardService.getBenchAging());
    }

    @GetMapping("/ai-insights")
    @Operation(summary = "Get AI-powered insights")
    public ResponseEntity<List<AIInsightDTO>> getAIInsights() {
        return ResponseEntity.ok(dashboardService.getAIInsights());
    }

    @GetMapping("/skill-gaps")
    @Operation(summary = "Get skill gap analysis")
    public ResponseEntity<List<SkillGapDTO>> getSkillGapAnalysis() {
        return ResponseEntity.ok(dashboardService.getSkillGapAnalysis());
    }

    @GetMapping("/cost-savings")
    @Operation(summary = "Get cost saving suggestions")
    public ResponseEntity<List<CostSavingDTO>> getCostSavingSuggestions() {
        return ResponseEntity.ok(dashboardService.getCostSavingSuggestions());
    }

    @GetMapping("/upcoming-bench")
    @Operation(summary = "Get upcoming bench employees")
    public ResponseEntity<List<UpcomingBenchDTO>> getUpcomingBenchEmployees() {
        return ResponseEntity.ok(dashboardService.getUpcomingBenchEmployees());
    }

    @GetMapping("/hiring-recommendations")
    @Operation(summary = "Get hiring recommendations")
    public ResponseEntity<List<HiringRecommendationDTO>> getHiringRecommendations() {
        return ResponseEntity.ok(dashboardService.getHiringRecommendations());
    }

    @GetMapping("/employee-replacements")
    @Operation(summary = "Get employee replacement suggestions")
    public ResponseEntity<List<EmployeeReplacementDTO>> getEmployeeReplacements() {
        return ResponseEntity.ok(dashboardService.getEmployeeReplacements());
    }
}
