package com.optibench.dto;

import java.time.LocalDate;
import java.util.UUID;

public class PerformanceRecordDTO {
    private UUID id;
    private UUID employeeId;
    private String employeeName;
    private UUID projectId;
    private String projectName;
    private Double sprintScore;
    private Double taskCompletion;
    private Double attendanceScore;
    private Double clientRating;
    private Double aggregateScore;
    private LocalDate reviewDate;
    private Integer warningLevel;
    private Integer bugCount;
    private Integer deadlineMisses;
    private String managerComments;
    private java.time.LocalDateTime createdAt;
    
    public PerformanceRecordDTO() {}
    
    public PerformanceRecordDTO(UUID id, UUID employeeId, String employeeName, UUID projectId, String projectName,
                                Double sprintScore, Double taskCompletion, Double attendanceScore, Double clientRating,
                                Double aggregateScore, LocalDate reviewDate, Integer warningLevel,
                                Integer bugCount, Integer deadlineMisses, String managerComments,
                                java.time.LocalDateTime createdAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.projectId = projectId;
        this.projectName = projectName;
        this.sprintScore = sprintScore;
        this.taskCompletion = taskCompletion;
        this.attendanceScore = attendanceScore;
        this.clientRating = clientRating;
        this.aggregateScore = aggregateScore;
        this.reviewDate = reviewDate;
        this.warningLevel = warningLevel;
        this.bugCount = bugCount;
        this.deadlineMisses = deadlineMisses;
        this.managerComments = managerComments;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }
    public Double getSprintScore() { return sprintScore; }
    public void setSprintScore(Double sprintScore) { this.sprintScore = sprintScore; }
    public Double getTaskCompletion() { return taskCompletion; }
    public void setTaskCompletion(Double taskCompletion) { this.taskCompletion = taskCompletion; }
    public Double getAttendanceScore() { return attendanceScore; }
    public void setAttendanceScore(Double attendanceScore) { this.attendanceScore = attendanceScore; }
    public Double getClientRating() { return clientRating; }
    public void setClientRating(Double clientRating) { this.clientRating = clientRating; }
    public Double getAggregateScore() { return aggregateScore; }
    public void setAggregateScore(Double aggregateScore) { this.aggregateScore = aggregateScore; }
    public LocalDate getReviewDate() { return reviewDate; }
    public void setReviewDate(LocalDate reviewDate) { this.reviewDate = reviewDate; }
    public Integer getWarningLevel() { return warningLevel; }
    public void setWarningLevel(Integer warningLevel) { this.warningLevel = warningLevel; }
    public Integer getBugCount() { return bugCount; }
    public void setBugCount(Integer bugCount) { this.bugCount = bugCount; }
    public Integer getDeadlineMisses() { return deadlineMisses; }
    public void setDeadlineMisses(Integer deadlineMisses) { this.deadlineMisses = deadlineMisses; }
    public String getManagerComments() { return managerComments; }
    public void setManagerComments(String managerComments) { this.managerComments = managerComments; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}
