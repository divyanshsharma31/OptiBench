package com.optibench.dto;

import com.optibench.model.enums.EmployeeStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class EmployeeDTO {
    private UUID id;
    private String name;
    private String email;
    private Double experience;
    private String designation;
    private String location;
    private EmployeeStatus currentStatus;
    private LocalDate availableFrom;
    private Double ctc;
    private String photoUrl;
    private String resumeUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<EmployeeSkillDTO> skills;
    private String temporaryPassword;
    
    public EmployeeDTO() {}
    
    public EmployeeDTO(UUID id, String name, String email, Double experience, String designation, String location,
                       EmployeeStatus currentStatus, LocalDate availableFrom, Double ctc,
                       String photoUrl, String resumeUrl, LocalDateTime createdAt, LocalDateTime updatedAt, List<EmployeeSkillDTO> skills) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.experience = experience;
        this.designation = designation;
        this.location = location;
        this.currentStatus = currentStatus;
        this.availableFrom = availableFrom;
        this.ctc = ctc;
        this.photoUrl = photoUrl;
        this.resumeUrl = resumeUrl;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.skills = skills;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Double getExperience() { return experience; }
    public void setExperience(Double experience) { this.experience = experience; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public EmployeeStatus getCurrentStatus() { return currentStatus; }
    public void setCurrentStatus(EmployeeStatus currentStatus) { this.currentStatus = currentStatus; }
    public LocalDate getAvailableFrom() { return availableFrom; }
    public void setAvailableFrom(LocalDate availableFrom) { this.availableFrom = availableFrom; }
    public Double getCtc() { return ctc; }
    public void setCtc(Double ctc) { this.ctc = ctc; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public String getResumeUrl() { return resumeUrl; }
    public void setResumeUrl(String resumeUrl) { this.resumeUrl = resumeUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public List<EmployeeSkillDTO> getSkills() { return skills; }
    public void setSkills(List<EmployeeSkillDTO> skills) { this.skills = skills; }
    public String getTemporaryPassword() { return temporaryPassword; }
    public void setTemporaryPassword(String temporaryPassword) { this.temporaryPassword = temporaryPassword; }
}
