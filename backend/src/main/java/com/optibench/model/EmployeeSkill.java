package com.optibench.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;
import com.optibench.model.enums.SkillApprovalStatus;

@Entity
@Table(name = "employee_skills")
public class EmployeeSkill {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;
    
    @Column(name = "skill_id", nullable = false)
    private UUID skillId;
    
    @Column(nullable = false)
    private Integer proficiencyLevel; // 1-10
    
    private Double yearsOfExperience;
    
    private LocalDate lastValidated;
    
    private String certificationUrl;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status")
    private SkillApprovalStatus approvalStatus = SkillApprovalStatus.UNVERIFIED;
    
    @Column(nullable = false, updatable = false)
    private LocalDate createdAt = LocalDate.now();
    
    @Column(nullable = false)
    private LocalDate updatedAt = LocalDate.now();
    
    public EmployeeSkill() {}
    
    public EmployeeSkill(UUID id, UUID employeeId, UUID skillId, Integer proficiencyLevel, 
                          Double yearsOfExperience, LocalDate lastValidated, String certificationUrl, 
                          LocalDate createdAt, LocalDate updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.skillId = skillId;
        this.proficiencyLevel = proficiencyLevel;
        this.yearsOfExperience = yearsOfExperience;
        this.lastValidated = lastValidated;
        this.certificationUrl = certificationUrl;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
    
    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDate.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDate.now();
        }
        if (approvalStatus == null) {
            approvalStatus = SkillApprovalStatus.UNVERIFIED;
        }
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDate.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public UUID getSkillId() { return skillId; }
    public void setSkillId(UUID skillId) { this.skillId = skillId; }
    public Integer getProficiencyLevel() { return proficiencyLevel; }
    public void setProficiencyLevel(Integer proficiencyLevel) { this.proficiencyLevel = proficiencyLevel; }
    public Double getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Double yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
    public LocalDate getLastValidated() { return lastValidated; }
    public void setLastValidated(LocalDate lastValidated) { this.lastValidated = lastValidated; }
    public String getCertificationUrl() { return certificationUrl; }
    public void setCertificationUrl(String certificationUrl) { this.certificationUrl = certificationUrl; }
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
    public LocalDate getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDate updatedAt) { this.updatedAt = updatedAt; }
    public SkillApprovalStatus getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(SkillApprovalStatus approvalStatus) { this.approvalStatus = approvalStatus; }
}
