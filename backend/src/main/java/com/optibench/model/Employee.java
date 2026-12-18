package com.optibench.model;

import com.optibench.model.enums.EmployeeStatus;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "employees")
public class Employee {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    private Double experience; // in years
    
    private String designation;
    
    private String location;
    
    @Enumerated(EnumType.STRING)
    private EmployeeStatus currentStatus;
    
    @Column(name = "available_from")
    private LocalDate availableFrom;
    
    @Column(nullable = false)
    private Double ctc; // Cost to Company
    
    @Column(name = "photo_url")
    private String photoUrl;
    
    @Column(name = "resume_url")
    private String resumeUrl;
    
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    public Employee() {}
    
    public Employee(UUID id, String name, String email, Double experience, String designation, 
                    String location, EmployeeStatus currentStatus, LocalDate availableFrom,
                    Double ctc, String photoUrl, String resumeUrl, LocalDateTime createdAt, LocalDateTime updatedAt) {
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
    }
    
    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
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
}
