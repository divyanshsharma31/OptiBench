package com.optibench.dto;

import java.time.LocalDate;
import java.util.UUID;

public class UpcomingBenchDTO {
    private UUID employeeId;
    private String employeeName;
    private String currentProject;
    private LocalDate availableFrom;
    private Integer daysUntilAvailable;
    private Double experience;   // ← new field

    public UpcomingBenchDTO() {}

    public UpcomingBenchDTO(UUID employeeId, String employeeName, String currentProject,
                           LocalDate availableFrom, Integer daysUntilAvailable, Double experience) {
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.currentProject = currentProject;
        this.availableFrom = availableFrom;
        this.daysUntilAvailable = daysUntilAvailable;
        this.experience = experience;   // ← new
    }

    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getCurrentProject() { return currentProject; }
    public void setCurrentProject(String currentProject) { this.currentProject = currentProject; }
    public LocalDate getAvailableFrom() { return availableFrom; }
    public void setAvailableFrom(LocalDate availableFrom) { this.availableFrom = availableFrom; }
    public Integer getDaysUntilAvailable() { return daysUntilAvailable; }
    public void setDaysUntilAvailable(Integer daysUntilAvailable) { this.daysUntilAvailable = daysUntilAvailable; }
    public Double getExperience() { return experience; }
    public void setExperience(Double experience) { this.experience = experience; }   // ← new
}