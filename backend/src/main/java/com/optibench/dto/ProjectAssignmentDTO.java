package com.optibench.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class ProjectAssignmentDTO {
    private UUID assignmentId;
    private UUID employeeId;
    private String employeeName;
    private String designation;
    private LocalDate startDate;
    private Double matchScore; // Can be null if not computed
    private List<String> matchedSkills;
    private List<String> missingSkills;

    public ProjectAssignmentDTO() {}

    public ProjectAssignmentDTO(UUID assignmentId, UUID employeeId, String employeeName, String designation, 
                                LocalDate startDate, Double matchScore, List<String> matchedSkills, List<String> missingSkills) {
        this.assignmentId = assignmentId;
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.designation = designation;
        this.startDate = startDate;
        this.matchScore = matchScore;
        this.matchedSkills = matchedSkills;
        this.missingSkills = missingSkills;
    }

    public UUID getAssignmentId() {
        return assignmentId;
    }

    public void setAssignmentId(UUID assignmentId) {
        this.assignmentId = assignmentId;
    }

    public UUID getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(UUID employeeId) {
        this.employeeId = employeeId;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public Double getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(Double matchScore) {
        this.matchScore = matchScore;
    }

    public List<String> getMatchedSkills() {
        return matchedSkills;
    }

    public void setMatchedSkills(List<String> matchedSkills) {
        this.matchedSkills = matchedSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }
}
