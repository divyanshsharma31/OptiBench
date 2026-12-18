package com.optibench.controller;

import com.optibench.dto.MatchResultDTO;
import com.optibench.service.MatchingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/matching")
@CrossOrigin(origins = "*")
@Tag(name = "AI Matching", description = "AI-powered employee-project matching")
@PreAuthorize("hasAnyRole('ADMIN','RESOURCE_MANAGER')")
public class MatchingController {
    
    private final MatchingService matchingService;
    
    public MatchingController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }
    
    @GetMapping("/project/{projectId}")
    @Operation(summary = "Get AI-matched employees for a project")
    public ResponseEntity<List<MatchResultDTO>> getMatchesForProject(@PathVariable UUID projectId) {
        return ResponseEntity.ok(matchingService.findMatchesForProject(projectId));
    }
}
