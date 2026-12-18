package com.optibench.dto;

public class PerformanceMetricsDTO {
    private Double taskCompletion;
    private Double attendanceScore;
    private Double clientRating;
    private Integer bugCount;
    private Integer deadlineMisses;
    private Double sprintScore;
    private Double aggregateScore;

    public PerformanceMetricsDTO() {}

    public PerformanceMetricsDTO(Double taskCompletion, Double attendanceScore, Double clientRating,
                                 Integer bugCount, Integer deadlineMisses, Double sprintScore,
                                 Double aggregateScore) {
        this.taskCompletion = taskCompletion;
        this.attendanceScore = attendanceScore;
        this.clientRating = clientRating;
        this.bugCount = bugCount;
        this.deadlineMisses = deadlineMisses;
        this.sprintScore = sprintScore;
        this.aggregateScore = aggregateScore;
    }

    public Double getTaskCompletion() { return taskCompletion; }
    public void setTaskCompletion(Double taskCompletion) { this.taskCompletion = taskCompletion; }
    public Double getAttendanceScore() { return attendanceScore; }
    public void setAttendanceScore(Double attendanceScore) { this.attendanceScore = attendanceScore; }
    public Double getClientRating() { return clientRating; }
    public void setClientRating(Double clientRating) { this.clientRating = clientRating; }
    public Integer getBugCount() { return bugCount; }
    public void setBugCount(Integer bugCount) { this.bugCount = bugCount; }
    public Integer getDeadlineMisses() { return deadlineMisses; }
    public void setDeadlineMisses(Integer deadlineMisses) { this.deadlineMisses = deadlineMisses; }
    public Double getSprintScore() { return sprintScore; }
    public void setSprintScore(Double sprintScore) { this.sprintScore = sprintScore; }
    public Double getAggregateScore() { return aggregateScore; }
    public void setAggregateScore(Double aggregateScore) { this.aggregateScore = aggregateScore; }
}
