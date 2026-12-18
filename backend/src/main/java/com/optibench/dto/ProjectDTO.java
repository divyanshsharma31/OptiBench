package com.optibench.dto;

import com.optibench.model.enums.Priority;
import com.optibench.model.enums.ProjectStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class ProjectDTO {
    private UUID id;
    private String name;
    private String client;
    private LocalDate startDate;
    private LocalDate endDate;
    private Priority priority;
    private ProjectStatus status;
    private Integer budgetedHeadcount;
    private String description;
    private LocalDate createdAt;
    private LocalDate updatedAt;
    private List<ProjectRequirementDTO> requirements;
    private Integer assignedCount;
    
    public ProjectDTO() {}
    
    public ProjectDTO(UUID id, String name, String client, LocalDate startDate, LocalDate endDate,
                      Priority priority, ProjectStatus status, Integer budgetedHeadcount, String description,
                      LocalDate createdAt, LocalDate updatedAt, List<ProjectRequirementDTO> requirements, Integer assignedCount) {
        this.id = id;
        this.name = name;
        this.client = client;
        this.startDate = startDate;
        this.endDate = endDate;
        this.priority = priority;
        this.status = status;
        this.budgetedHeadcount = budgetedHeadcount;
        this.description = description;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.requirements = requirements;
        this.assignedCount = assignedCount;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getClient() { return client; }
    public void setClient(String client) { this.client = client; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }
    public ProjectStatus getStatus() { return status; }
    public void setStatus(ProjectStatus status) { this.status = status; }
    public Integer getBudgetedHeadcount() { return budgetedHeadcount; }
    public void setBudgetedHeadcount(Integer budgetedHeadcount) { this.budgetedHeadcount = budgetedHeadcount; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
    public LocalDate getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDate updatedAt) { this.updatedAt = updatedAt; }
    public List<ProjectRequirementDTO> getRequirements() { return requirements; }
    public void setRequirements(List<ProjectRequirementDTO> requirements) { this.requirements = requirements; }
    public Integer getAssignedCount() { return assignedCount; }
    public void setAssignedCount(Integer assignedCount) { this.assignedCount = assignedCount; }
}
