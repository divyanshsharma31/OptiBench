package com.optibench.dto;

import java.time.LocalDate;
import java.util.UUID;

public class EmployeeAssignmentDTO {
    private UUID id;
    private UUID projectId;
    private String projectName;
    private String client;
    private LocalDate startDate;
    private LocalDate endDate;
    private boolean active;

    public EmployeeAssignmentDTO() {}

    public EmployeeAssignmentDTO(UUID id, UUID projectId, String projectName, String client, LocalDate startDate, LocalDate endDate, boolean active) {
        this.id = id;
        this.projectId = projectId;
        this.projectName = projectName;
        this.client = client;
        this.startDate = startDate;
        this.endDate = endDate;
        this.active = active;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    
    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }
    
    public String getClient() { return client; }
    public void setClient(String client) { this.client = client; }
    
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
