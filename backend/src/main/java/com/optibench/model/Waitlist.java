package com.optibench.model;

import com.optibench.model.enums.WaitlistStatus;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "waitlist")
public class Waitlist {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    private Double matchScore;
    
    @Column(columnDefinition = "TEXT")
    private String missingSkills; // JSON string
    
    private LocalDate estimatedReadyDate;
    
    @Enumerated(EnumType.STRING)
    private WaitlistStatus status;
    
    @Column(nullable = false, updatable = false)
    private LocalDate createdAt = LocalDate.now();
    
    @Column(nullable = false)
    private LocalDate updatedAt = LocalDate.now();
    
    public Waitlist() {}
    
    public Waitlist(UUID id, UUID employeeId, UUID projectId, Double matchScore, String missingSkills, 
                     LocalDate estimatedReadyDate, WaitlistStatus status, LocalDate createdAt, LocalDate updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.projectId = projectId;
        this.matchScore = matchScore;
        this.missingSkills = missingSkills;
        this.estimatedReadyDate = estimatedReadyDate;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDate.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }
    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }
    public LocalDate getEstimatedReadyDate() { return estimatedReadyDate; }
    public void setEstimatedReadyDate(LocalDate estimatedReadyDate) { this.estimatedReadyDate = estimatedReadyDate; }
    public WaitlistStatus getStatus() { return status; }
    public void setStatus(WaitlistStatus status) { this.status = status; }
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
    public LocalDate getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDate updatedAt) { this.updatedAt = updatedAt; }
}
