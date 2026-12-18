package com.optibench.dto;

import java.util.List;

public class EmployeeBenchInfo {
    private String employeeId;
    private String name;
    private String designation;
    private Integer daysOnBench;
    private Double ctc;
    private List<String> skills;
    
    public EmployeeBenchInfo() {}
    
    public EmployeeBenchInfo(String employeeId, String name, String designation, Integer daysOnBench,
                             Double ctc, List<String> skills) {
        this.employeeId = employeeId;
        this.name = name;
        this.designation = designation;
        this.daysOnBench = daysOnBench;
        this.ctc = ctc;
        this.skills = skills;
    }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public Integer getDaysOnBench() { return daysOnBench; }
    public void setDaysOnBench(Integer daysOnBench) { this.daysOnBench = daysOnBench; }
    public Double getCtc() { return ctc; }
    public void setCtc(Double ctc) { this.ctc = ctc; }
    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }
}
