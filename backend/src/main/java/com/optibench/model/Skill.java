package com.optibench.model;

import jakarta.persistence.*;
import java.util.UUID;
import com.optibench.model.enums.SkillCategory;

@Entity
@Table(name = "skills")
public class Skill {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false, unique = true)
    private String skillName;
    
    @Enumerated(EnumType.STRING)
    private SkillCategory category;
    
    private Integer avgTrainingDays;
    
    @Column(nullable = false, updatable = false)
    private java.time.LocalDate createdAt = java.time.LocalDate.now();
    
    public Skill() {}
    
    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = java.time.LocalDate.now();
        }
    }
    
    public Skill(UUID id, String skillName, SkillCategory category, Integer avgTrainingDays, java.time.LocalDate createdAt) {
        this.id = id;
        this.skillName = skillName;
        this.category = category;
        this.avgTrainingDays = avgTrainingDays;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
    public SkillCategory getCategory() { return category; }
    public void setCategory(SkillCategory category) { this.category = category; }
    public Integer getAvgTrainingDays() { return avgTrainingDays; }
    public void setAvgTrainingDays(Integer avgTrainingDays) { this.avgTrainingDays = avgTrainingDays; }
    public java.time.LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDate createdAt) { this.createdAt = createdAt; }
}
