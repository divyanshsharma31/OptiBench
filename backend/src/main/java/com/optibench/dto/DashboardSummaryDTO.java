package com.optibench.dto;

public class DashboardSummaryDTO {
    private Integer benchEmployees;
    private Integer openProjects;
    private Double monthlyBenchCost;
    private Integer activeEmployees;
    private Integer skillCoverage;
    private Integer benchRisk;

    public DashboardSummaryDTO() {}

    public DashboardSummaryDTO(Integer benchEmployees, Integer openProjects, Double monthlyBenchCost,
                               Integer activeEmployees, Integer skillCoverage, Integer benchRisk) {
        this.benchEmployees = benchEmployees;
        this.openProjects = openProjects;
        this.monthlyBenchCost = monthlyBenchCost;
        this.activeEmployees = activeEmployees;
        this.skillCoverage = skillCoverage;
        this.benchRisk = benchRisk;
    }

    public Integer getBenchEmployees() { return benchEmployees; }
    public void setBenchEmployees(Integer benchEmployees) { this.benchEmployees = benchEmployees; }
    public Integer getOpenProjects() { return openProjects; }
    public void setOpenProjects(Integer openProjects) { this.openProjects = openProjects; }
    public Double getMonthlyBenchCost() { return monthlyBenchCost; }
    public void setMonthlyBenchCost(Double monthlyBenchCost) { this.monthlyBenchCost = monthlyBenchCost; }
    public Integer getActiveEmployees() { return activeEmployees; }
    public void setActiveEmployees(Integer activeEmployees) { this.activeEmployees = activeEmployees; }
    public Integer getSkillCoverage() { return skillCoverage; }
    public void setSkillCoverage(Integer skillCoverage) { this.skillCoverage = skillCoverage; }
    public Integer getBenchRisk() { return benchRisk; }
    public void setBenchRisk(Integer benchRisk) { this.benchRisk = benchRisk; }
}
