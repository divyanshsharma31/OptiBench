package com.optibench.dto;

import com.optibench.model.enums.SkillCategory;
import java.time.LocalDate;
import java.util.UUID;

public class SkillDTO {
    private UUID id;
    private String skillName;
    private SkillCategory category;
    private Integer avgTrainingDays;
    private LocalDate createdAt;
    
    public SkillDTO() {}
    
    public SkillDTO(UUID id, String skillName, SkillCategory category, Integer avgTrainingDays, LocalDate createdAt) {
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
    public LocalDate getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDate createdAt) { this.createdAt = createdAt; }
}
