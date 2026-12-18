package com.optibench.dto;

import com.optibench.model.enums.WaitlistStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class WaitlistDTO {
    private UUID id;
    private UUID employeeId;
    private String employeeName;
    private UUID projectId;
    private String projectName;
    private Double matchScore;
    private List<String> missingSkills;
    private LocalDate estimatedReadyDate;
    private WaitlistStatus status;
    private LocalDate createdAt;
    private LocalDate updatedAt;
    
    public WaitlistDTO() {}
    
    public WaitlistDTO(UUID id, UUID employeeId, String employeeName, UUID projectId, String projectName,
                       Double matchScore, List<String> missingSkills, LocalDate estimatedReadyDate,
                       WaitlistStatus status, LocalDate createdAt, LocalDate updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.projectId = projectId;
        this.projectName = projectName;
        this.matchScore = matchScore;
        this.missingSkills = missingSkills;
        this.estimatedReadyDate = estimatedReadyDate;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }
    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }
    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }
    public LocalDate getEstimatedReadyDate() { return estimatedReadyDate; }
    public void setEstimatedReadyDate(LocalDate estimatedReadyDate) { this.estimatedReadyDate = estimatedReadyDate; }
    public WaitlistStatus getStatus() { return status; }
    public void setStatus(WaitlistStatus status) { this.status = status; }
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
    public LocalDate getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDate updatedAt) { this.updatedAt = updatedAt; }
}
