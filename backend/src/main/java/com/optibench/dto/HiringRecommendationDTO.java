package com.optibench.dto;

public class HiringRecommendationDTO {
    private String skillName;
    private Integer countNeeded;
    private String reason;

    public HiringRecommendationDTO() {}

    public HiringRecommendationDTO(String skillName, Integer countNeeded, String reason) {
        this.skillName = skillName;
        this.countNeeded = countNeeded;
        this.reason = reason;
    }

    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
    public Integer getCountNeeded() { return countNeeded; }
    public void setCountNeeded(Integer countNeeded) { this.countNeeded = countNeeded; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
