package com.optibench.dto;

import java.util.UUID;
import java.util.List;

public class EmployeeReplacementDTO {
    private UUID currentEmployeeId;
    private String currentEmployeeName;
    private Integer currentPerformanceScore;
    private UUID replacementEmployeeId;
    private String replacementEmployeeName;
    private Integer replacementPerformanceScore;
    private Integer confidence;
    private List<String> reasons;

    public EmployeeReplacementDTO() {}

    public EmployeeReplacementDTO(UUID currentEmployeeId, String currentEmployeeName, Integer currentPerformanceScore,
                                  UUID replacementEmployeeId, String replacementEmployeeName, Integer replacementPerformanceScore,
                                  Integer confidence, List<String> reasons) {
        this.currentEmployeeId = currentEmployeeId;
        this.currentEmployeeName = currentEmployeeName;
        this.currentPerformanceScore = currentPerformanceScore;
        this.replacementEmployeeId = replacementEmployeeId;
        this.replacementEmployeeName = replacementEmployeeName;
        this.replacementPerformanceScore = replacementPerformanceScore;
        this.confidence = confidence;
        this.reasons = reasons;
    }

    public UUID getCurrentEmployeeId() { return currentEmployeeId; }
    public void setCurrentEmployeeId(UUID currentEmployeeId) { this.currentEmployeeId = currentEmployeeId; }
    public String getCurrentEmployeeName() { return currentEmployeeName; }
    public void setCurrentEmployeeName(String currentEmployeeName) { this.currentEmployeeName = currentEmployeeName; }
    public Integer getCurrentPerformanceScore() { return currentPerformanceScore; }
    public void setCurrentPerformanceScore(Integer currentPerformanceScore) { this.currentPerformanceScore = currentPerformanceScore; }
    public UUID getReplacementEmployeeId() { return replacementEmployeeId; }
    public void setReplacementEmployeeId(UUID replacementEmployeeId) { this.replacementEmployeeId = replacementEmployeeId; }
    public String getReplacementEmployeeName() { return replacementEmployeeName; }
    public void setReplacementEmployeeName(String replacementEmployeeName) { this.replacementEmployeeName = replacementEmployeeName; }
    public Integer getReplacementPerformanceScore() { return replacementPerformanceScore; }
    public void setReplacementPerformanceScore(Integer replacementPerformanceScore) { this.replacementPerformanceScore = replacementPerformanceScore; }
    public Integer getConfidence() { return confidence; }
    public void setConfidence(Integer confidence) { this.confidence = confidence; }
    public List<String> getReasons() { return reasons; }
    public void setReasons(List<String> reasons) { this.reasons = reasons; }
}
