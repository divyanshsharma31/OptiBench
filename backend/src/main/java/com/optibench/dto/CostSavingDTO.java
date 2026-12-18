package com.optibench.dto;

import java.util.UUID;

public class CostSavingDTO {
    private UUID employeeId;
    private String employeeName;
    private String currentProject;
    private String suggestedProject;
    private Double monthlySavings;

    public CostSavingDTO() {}

    public CostSavingDTO(UUID employeeId, String employeeName, String currentProject,
                        String suggestedProject, Double monthlySavings) {
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.currentProject = currentProject;
        this.suggestedProject = suggestedProject;
        this.monthlySavings = monthlySavings;
    }

    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getCurrentProject() { return currentProject; }
    public void setCurrentProject(String currentProject) { this.currentProject = currentProject; }
    public String getSuggestedProject() { return suggestedProject; }
    public void setSuggestedProject(String suggestedProject) { this.suggestedProject = suggestedProject; }
    public Double getMonthlySavings() { return monthlySavings; }
    public void setMonthlySavings(Double monthlySavings) { this.monthlySavings = monthlySavings; }
}
