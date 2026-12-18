package com.optibench.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "project_requirements")
public class ProjectRequirement {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "project_id", nullable = false)
    private UUID projectId;
    
    @Column(name = "skill_id", nullable = false)
    private UUID skillId;
    
    @Column(nullable = false)
    private Integer requiredLevel; // Minimum proficiency level 1-10
    
    private Boolean isMandatory = true;
    
    private Integer requiredCount = 1;
    
    @Column(nullable = false, updatable = false)
    private java.time.LocalDate createdAt = java.time.LocalDate.now();
    
    public ProjectRequirement() {}
    
    public ProjectRequirement(UUID id, UUID projectId, UUID skillId, Integer requiredLevel, 
                              Boolean isMandatory, Integer requiredCount, java.time.LocalDate createdAt) {
        this.id = id;
        this.projectId = projectId;
        this.skillId = skillId;
        this.requiredLevel = requiredLevel;
        this.isMandatory = isMandatory;
        this.requiredCount = requiredCount;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public UUID getSkillId() { return skillId; }
    public void setSkillId(UUID skillId) { this.skillId = skillId; }
    public Integer getRequiredLevel() { return requiredLevel; }
    public void setRequiredLevel(Integer requiredLevel) { this.requiredLevel = requiredLevel; }
    public Boolean getIsMandatory() { return isMandatory; }
    public void setIsMandatory(Boolean isMandatory) { this.isMandatory = isMandatory; }
    public Integer getRequiredCount() { return requiredCount; }
    public void setRequiredCount(Integer requiredCount) { this.requiredCount = requiredCount; }
    public java.time.LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDate createdAt) { this.createdAt = createdAt; }
}
