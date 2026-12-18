package com.optibench.dto;

import java.util.List;
import java.util.UUID;

public class MatchResultDTO {
    private UUID employeeId;
    private String employeeName;
    private String email;
    private Double experience;
    private String designation;
    private Double matchScore;
    private Double skillScore;
    private Double experienceScore;
    private Double availabilityScore;
    private Double performanceScore;
    private List<String> missingSkills;
    private List<String> matchingSkills;
    private String fitStatus;
    private String recommendation;
    private Integer estimatedTrainingDays;
    
    public MatchResultDTO() {}
    
    public MatchResultDTO(UUID employeeId, String employeeName, String email, Double experience, String designation,
                          Double matchScore, Double skillScore, Double experienceScore, Double availabilityScore,
                          Double performanceScore, List<String> missingSkills, List<String> matchingSkills,
                          String fitStatus, String recommendation, Integer estimatedTrainingDays) {
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.email = email;
        this.experience = experience;
        this.designation = designation;
        this.matchScore = matchScore;
        this.skillScore = skillScore;
        this.experienceScore = experienceScore;
        this.availabilityScore = availabilityScore;
        this.performanceScore = performanceScore;
        this.missingSkills = missingSkills;
        this.matchingSkills = matchingSkills;
        this.fitStatus = fitStatus;
        this.recommendation = recommendation;
        this.estimatedTrainingDays = estimatedTrainingDays;
    }

    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Double getExperience() { return experience; }
    public void setExperience(Double experience) { this.experience = experience; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }
    public Double getSkillScore() { return skillScore; }
    public void setSkillScore(Double skillScore) { this.skillScore = skillScore; }
    public Double getExperienceScore() { return experienceScore; }
    public void setExperienceScore(Double experienceScore) { this.experienceScore = experienceScore; }
    public Double getAvailabilityScore() { return availabilityScore; }
    public void setAvailabilityScore(Double availabilityScore) { this.availabilityScore = availabilityScore; }
    public Double getPerformanceScore() { return performanceScore; }
    public void setPerformanceScore(Double performanceScore) { this.performanceScore = performanceScore; }
    public List<String> getMissingSkills() { return missingSkills; }
    public void setMissingSkills(List<String> missingSkills) { this.missingSkills = missingSkills; }
    public List<String> getMatchingSkills() { return matchingSkills; }
    public void setMatchingSkills(List<String> matchingSkills) { this.matchingSkills = matchingSkills; }
    public String getFitStatus() { return fitStatus; }
    public void setFitStatus(String fitStatus) { this.fitStatus = fitStatus; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
    public Integer getEstimatedTrainingDays() { return estimatedTrainingDays; }
    public void setEstimatedTrainingDays(Integer estimatedTrainingDays) { this.estimatedTrainingDays = estimatedTrainingDays; }
}
