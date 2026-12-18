package com.optibench.dto;

import java.util.UUID;

public class EmployeeAttentionDTO {
    private UUID employeeId;
    private String employeeName;
    private String email;
    private String designation;
    private Integer performanceScore;
    private Integer benchDays;
    private String recommendation;
    private String attentionType; // "WARNING", "UPSKILL", "CRITICAL"

    public EmployeeAttentionDTO() {}

    public EmployeeAttentionDTO(UUID employeeId, String employeeName, String email, String designation,
                                Integer performanceScore, Integer benchDays, String recommendation, String attentionType) {
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.email = email;
        this.designation = designation;
        this.performanceScore = performanceScore;
        this.benchDays = benchDays;
        this.recommendation = recommendation;
        this.attentionType = attentionType;
    }

    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public Integer getPerformanceScore() { return performanceScore; }
    public void setPerformanceScore(Integer performanceScore) { this.performanceScore = performanceScore; }
    public Integer getBenchDays() { return benchDays; }
    public void setBenchDays(Integer benchDays) { this.benchDays = benchDays; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
    public String getAttentionType() { return attentionType; }
    public void setAttentionType(String attentionType) { this.attentionType = attentionType; }
}
