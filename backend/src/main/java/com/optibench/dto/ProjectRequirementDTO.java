package com.optibench.dto;

import java.util.UUID;

public class ProjectRequirementDTO {
    private UUID id;
    private UUID projectId;
    private UUID skillId;
    private String skillName;
    private Integer requiredLevel;
    private Boolean isMandatory;
    private Integer requiredCount;
    
    public ProjectRequirementDTO() {}
    
    public ProjectRequirementDTO(UUID id, UUID projectId, UUID skillId, String skillName, Integer requiredLevel,
                                  Boolean isMandatory, Integer requiredCount) {
        this.id = id;
        this.projectId = projectId;
        this.skillId = skillId;
        this.skillName = skillName;
        this.requiredLevel = requiredLevel;
        this.isMandatory = isMandatory;
        this.requiredCount = requiredCount;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public UUID getSkillId() { return skillId; }
    public void setSkillId(UUID skillId) { this.skillId = skillId; }
    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
    public Integer getRequiredLevel() { return requiredLevel; }
    public void setRequiredLevel(Integer requiredLevel) { this.requiredLevel = requiredLevel; }
    public Boolean getIsMandatory() { return isMandatory; }
    public void setIsMandatory(Boolean isMandatory) { this.isMandatory = isMandatory; }
    public Integer getRequiredCount() { return requiredCount; }
    public void setRequiredCount(Integer requiredCount) { this.requiredCount = requiredCount; }
}
