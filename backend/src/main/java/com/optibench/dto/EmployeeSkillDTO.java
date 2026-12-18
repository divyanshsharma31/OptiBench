package com.optibench.dto;

import java.time.LocalDate;
import java.util.UUID;

public class EmployeeSkillDTO {
    private UUID id;
    private UUID employeeId;
    private UUID skillId;
    private String skillName;
    private Integer proficiencyLevel;
    private Double yearsOfExperience;
    private LocalDate lastValidated;
    private String certificationUrl;
    private String approvalStatus;
    private String employeeName;
    
    public EmployeeSkillDTO() {}
    
    public EmployeeSkillDTO(UUID id, UUID employeeId, UUID skillId, String skillName, Integer proficiencyLevel,
                            Double yearsOfExperience, LocalDate lastValidated, String certificationUrl) {
        this.id = id;
        this.employeeId = employeeId;
        this.skillId = skillId;
        this.skillName = skillName;
        this.proficiencyLevel = proficiencyLevel;
        this.yearsOfExperience = yearsOfExperience;
        this.lastValidated = lastValidated;
        this.certificationUrl = certificationUrl;
    }

    public EmployeeSkillDTO(UUID id, UUID employeeId, UUID skillId, String skillName, Integer proficiencyLevel,
                            Double yearsOfExperience, LocalDate lastValidated, String certificationUrl, 
                            String approvalStatus, String employeeName) {
        this.id = id;
        this.employeeId = employeeId;
        this.skillId = skillId;
        this.skillName = skillName;
        this.proficiencyLevel = proficiencyLevel;
        this.yearsOfExperience = yearsOfExperience;
        this.lastValidated = lastValidated;
        this.certificationUrl = certificationUrl;
        this.approvalStatus = approvalStatus;
        this.employeeName = employeeName;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public UUID getSkillId() { return skillId; }
    public void setSkillId(UUID skillId) { this.skillId = skillId; }
    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
    public Integer getProficiencyLevel() { return proficiencyLevel; }
    public void setProficiencyLevel(Integer proficiencyLevel) { this.proficiencyLevel = proficiencyLevel; }
    public Double getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Double yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
    public LocalDate getLastValidated() { return lastValidated; }
    public void setLastValidated(LocalDate lastValidated) { this.lastValidated = lastValidated; }
    public String getCertificationUrl() { return certificationUrl; }
    public void setCertificationUrl(String certificationUrl) { this.certificationUrl = certificationUrl; }
    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
}
