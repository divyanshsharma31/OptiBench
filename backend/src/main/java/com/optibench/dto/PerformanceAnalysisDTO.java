package com.optibench.dto;

import java.util.List;
import java.util.UUID;

public class PerformanceAnalysisDTO {
    private UUID employeeId;
    private String employeeName;
    private String recommendedAction;
    private String summary;
    private String explanation;
    private List<String> riskFactors;
    private List<String> strengths;
    private PerformanceMetricsDTO metrics;
    private String analysisSource;
    private Double confidenceScore;

    public PerformanceAnalysisDTO() {}

    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getRecommendedAction() { return recommendedAction; }
    public void setRecommendedAction(String recommendedAction) { this.recommendedAction = recommendedAction; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public List<String> getRiskFactors() { return riskFactors; }
    public void setRiskFactors(List<String> riskFactors) { this.riskFactors = riskFactors; }
    public List<String> getStrengths() { return strengths; }
    public void setStrengths(List<String> strengths) { this.strengths = strengths; }
    public PerformanceMetricsDTO getMetrics() { return metrics; }
    public void setMetrics(PerformanceMetricsDTO metrics) { this.metrics = metrics; }
    public String getAnalysisSource() { return analysisSource; }
    public void setAnalysisSource(String analysisSource) { this.analysisSource = analysisSource; }
    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }
}
