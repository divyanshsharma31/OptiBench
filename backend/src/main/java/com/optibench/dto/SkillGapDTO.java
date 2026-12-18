package com.optibench.dto;

public class SkillGapDTO {
    private String skillName;
    private Integer required;
    private Integer available;
    private Integer gap;

    public SkillGapDTO() {}

    public SkillGapDTO(String skillName, Integer required, Integer available, Integer gap) {
        this.skillName = skillName;
        this.required = required;
        this.available = available;
        this.gap = gap;
    }

    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
    public Integer getRequired() { return required; }
    public void setRequired(Integer required) { this.required = required; }
    public Integer getAvailable() { return available; }
    public void setAvailable(Integer available) { this.available = available; }
    public Integer getGap() { return gap; }
    public void setGap(Integer gap) { this.gap = gap; }
}
