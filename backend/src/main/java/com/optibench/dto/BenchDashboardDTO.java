package com.optibench.dto;

import java.util.List;
import java.util.Map;

public class BenchDashboardDTO {
    private Integer totalBenchCount;
    private Double estimatedMonthlyCost;
    private Integer availableToday;
    private Integer availableNextWeek;
    private Integer availableNextMonth;
    private List<EmployeeBenchInfo> benchEmployees;
    private Map<String, Integer> skillGapHeatmap;
    
    public BenchDashboardDTO() {}
    
    public BenchDashboardDTO(Integer totalBenchCount, Double estimatedMonthlyCost, Integer availableToday,
                              Integer availableNextWeek, Integer availableNextMonth, List<EmployeeBenchInfo> benchEmployees,
                              Map<String, Integer> skillGapHeatmap) {
        this.totalBenchCount = totalBenchCount;
        this.estimatedMonthlyCost = estimatedMonthlyCost;
        this.availableToday = availableToday;
        this.availableNextWeek = availableNextWeek;
        this.availableNextMonth = availableNextMonth;
        this.benchEmployees = benchEmployees;
        this.skillGapHeatmap = skillGapHeatmap;
    }

    public Integer getTotalBenchCount() { return totalBenchCount; }
    public void setTotalBenchCount(Integer totalBenchCount) { this.totalBenchCount = totalBenchCount; }
    public Double getEstimatedMonthlyCost() { return estimatedMonthlyCost; }
    public void setEstimatedMonthlyCost(Double estimatedMonthlyCost) { this.estimatedMonthlyCost = estimatedMonthlyCost; }
    public Integer getAvailableToday() { return availableToday; }
    public void setAvailableToday(Integer availableToday) { this.availableToday = availableToday; }
    public Integer getAvailableNextWeek() { return availableNextWeek; }
    public void setAvailableNextWeek(Integer availableNextWeek) { this.availableNextWeek = availableNextWeek; }
    public Integer getAvailableNextMonth() { return availableNextMonth; }
    public void setAvailableNextMonth(Integer availableNextMonth) { this.availableNextMonth = availableNextMonth; }
    public List<EmployeeBenchInfo> getBenchEmployees() { return benchEmployees; }
    public void setBenchEmployees(List<EmployeeBenchInfo> benchEmployees) { this.benchEmployees = benchEmployees; }
    public Map<String, Integer> getSkillGapHeatmap() { return skillGapHeatmap; }
    public void setSkillGapHeatmap(Map<String, Integer> skillGapHeatmap) { this.skillGapHeatmap = skillGapHeatmap; }
}
