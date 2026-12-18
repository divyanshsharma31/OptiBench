package com.optibench.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.optibench.dto.AIInsightDTO;
import com.optibench.dto.BenchAgingDTO;
import com.optibench.dto.CostSavingDTO;
import com.optibench.dto.DashboardSummaryDTO;
import com.optibench.dto.EmployeeAttentionDTO;
import com.optibench.dto.EmployeeReplacementDTO;
import com.optibench.dto.HiringRecommendationDTO;
import com.optibench.dto.SkillGapDTO;
import com.optibench.dto.UpcomingBenchDTO;
import com.optibench.model.Assignment;
import com.optibench.model.Employee;
import com.optibench.model.EmployeeSkill;
import com.optibench.model.PerformanceRecord;
import com.optibench.model.Project;
import com.optibench.model.ProjectRequirement;
import com.optibench.model.Skill;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.model.enums.ProjectStatus;
import com.optibench.repository.AssignmentRepository;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.EmployeeSkillRepository;
import com.optibench.repository.PerformanceRecordRepository;
import com.optibench.repository.ProjectRepository;
import com.optibench.repository.ProjectRequirementRepository;
import com.optibench.repository.SkillRepository;

@Service
public class DashboardService {
    
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final SkillRepository skillRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final ProjectRequirementRepository projectRequirementRepository;
    private final PerformanceRecordRepository performanceRecordRepository;
    private final AssignmentRepository assignmentRepository;

    public DashboardService(EmployeeRepository employeeRepository, ProjectRepository projectRepository,
                           SkillRepository skillRepository, EmployeeSkillRepository employeeSkillRepository,
                           ProjectRequirementRepository projectRequirementRepository,
                           PerformanceRecordRepository performanceRecordRepository,
                           AssignmentRepository assignmentRepository) {
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
        this.skillRepository = skillRepository;
        this.employeeSkillRepository = employeeSkillRepository;
        this.projectRequirementRepository = projectRequirementRepository;
        this.performanceRecordRepository = performanceRecordRepository;
        this.assignmentRepository = assignmentRepository;
    }

    public DashboardSummaryDTO getDashboardSummary() {
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        List<Project> openProjects = projectRepository.findByStatus(ProjectStatus.OPEN);
        List<Employee> allEmployees = employeeRepository.findAll();
        List<Skill> allSkills = skillRepository.findAll();

        double monthlyBenchCost = benchEmployees.stream()
                .mapToDouble(emp -> emp.getCtc() != null ? emp.getCtc() / 12.0 : 0.0)
                .sum();

        int benchRisk = calculateBenchRisk(benchEmployees);

        return new DashboardSummaryDTO(
                benchEmployees.size(),
                openProjects.size(),
                monthlyBenchCost,
                (int) allEmployees.stream().filter(e -> e.getCurrentStatus() == EmployeeStatus.ALLOCATED).count(),
                allSkills.size(),
                benchRisk
        );
    }

    private int calculateBenchRisk(List<Employee> benchEmployees) {
        LocalDate today = LocalDate.now();
        long highRiskCount = benchEmployees.stream()
                .filter(emp -> emp.getAvailableFrom() != null)
                .filter(emp -> ChronoUnit.DAYS.between(emp.getAvailableFrom(), today) > 60)
                .count();
        return (int) ((highRiskCount * 100.0) / Math.max(1, benchEmployees.size()));
    }

    public List<EmployeeAttentionDTO> getEmployeesRequiringAttention() {
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        List<EmployeeAttentionDTO> attentionList = new ArrayList<>();
        LocalDate today = LocalDate.now();
        
        List<PerformanceRecord> allRecords = performanceRecordRepository.findAll();
        Map<UUID, List<PerformanceRecord>> recordsByEmployee = allRecords.stream()
                .collect(Collectors.groupingBy(PerformanceRecord::getEmployeeId));

        for (Employee employee : benchEmployees) {
            List<PerformanceRecord> records = recordsByEmployee.getOrDefault(employee.getId(), new ArrayList<>());
            Integer performanceScore = null;
            if (!records.isEmpty()) {
                records.sort(Comparator.comparing(PerformanceRecord::getReviewDate));
                Double score = records.get(records.size() - 1).getAggregateScore();
                performanceScore = score != null ? score.intValue() : null;
            }

            int benchDays = employee.getAvailableFrom() != null ? 
                    (int) ChronoUnit.DAYS.between(employee.getAvailableFrom(), today) : 0;

            String recommendation = "";
            String attentionType = "WARNING";

            if (performanceScore != null && performanceScore < 60) {
                recommendation = "Performance below threshold - needs coaching";
                attentionType = "CRITICAL";
            } else if (benchDays > 90) {
                recommendation = "Long bench period - upskill or allocate urgently";
                attentionType = "UPSKILL";
            } else if (benchDays > 60) {
                recommendation = "Consider for upskilling programs";
                attentionType = "UPSKILL";
            } else if (performanceScore != null && performanceScore < 70) {
                recommendation = "Performance improvement needed)";
                attentionType = "WARNING";
            }

            if (!recommendation.isEmpty()) {
                attentionList.add(new EmployeeAttentionDTO(
                        employee.getId(),
                        employee.getName(),
                        employee.getEmail(),
                        employee.getDesignation(),
                        performanceScore,
                        benchDays,
                        recommendation,
                        attentionType
                ));
            }
        }

        return attentionList.stream()
                .sorted((a, b) -> {
                    int typeCompare = b.getAttentionType().compareTo(a.getAttentionType());
                    if (typeCompare != 0) return typeCompare;
                    return Integer.compare(b.getBenchDays(), a.getBenchDays());
                })
                .limit(10)
                .collect(Collectors.toList());
    }

    public BenchAgingDTO getBenchAging() {
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        LocalDate today = LocalDate.now();

        int zeroToThirty = 0, thirtyOneToSixty = 0, sixtyOneToNinety = 0, ninetyPlus = 0;

        for (Employee employee : benchEmployees) {
            if (employee.getAvailableFrom() == null) continue;
            long days = ChronoUnit.DAYS.between(employee.getAvailableFrom(), today);

            if (days <= 30) zeroToThirty++;
            else if (days <= 60) thirtyOneToSixty++;
            else if (days <= 90) sixtyOneToNinety++;
            else ninetyPlus++;
        }

        return new BenchAgingDTO(zeroToThirty, thirtyOneToSixty, sixtyOneToNinety, ninetyPlus);
    }

    public List<AIInsightDTO> getAIInsights() {
        List<AIInsightDTO> insights = new ArrayList<>();
        List<Project> openProjects = projectRepository.findByStatus(ProjectStatus.OPEN);
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        
        List<Skill> allSkills = skillRepository.findAll();
        Map<UUID, String> skillNameMap = allSkills.stream().collect(Collectors.toMap(Skill::getId, Skill::getSkillName));
        
        List<EmployeeSkill> allEmployeeSkills = employeeSkillRepository.findAll();
        Map<UUID, List<EmployeeSkill>> skillsByEmployee = allEmployeeSkills.stream()
                .collect(Collectors.groupingBy(EmployeeSkill::getEmployeeId));
        
        List<ProjectRequirement> allRequirements = projectRequirementRepository.findAll();
        Map<UUID, List<ProjectRequirement>> requirementsByProject = allRequirements.stream()
                .collect(Collectors.groupingBy(ProjectRequirement::getProjectId));

        // Skill demand analysis
        Map<String, Integer> skillDemand = new HashMap<>();
        for (Project project : openProjects) {
            List<ProjectRequirement> requirements = requirementsByProject.getOrDefault(project.getId(), Collections.emptyList());
            for (ProjectRequirement req : requirements) {
                String skillName = skillNameMap.get(req.getSkillId());
                if (skillName != null) {
                    skillDemand.merge(skillName, req.getRequiredCount(), Integer::sum);
                }
            }
        }

        // Find high demand skills
        skillDemand.entrySet().stream()
                .filter(entry -> entry.getValue() >= 3)
                .forEach(entry -> {
                    insights.add(new AIInsightDTO(
                            entry.getKey() + " demand increased significantly",
                            "DEMAND_INCREASE",
                            entry.getValue()
                    ));
                });

        // Skill shortage detection
        for (Map.Entry<String, Integer> entry : skillDemand.entrySet()) {
            int available = (int) benchEmployees.stream()
                    .flatMap(emp -> skillsByEmployee.getOrDefault(emp.getId(), Collections.emptyList()).stream())
                    .filter(es -> {
                        String skillName = skillNameMap.get(es.getSkillId());
                        return skillName != null && skillName.equals(entry.getKey());
                    })
                    .count();

            if (available < entry.getValue()) {
                insights.add(new AIInsightDTO(
                        entry.getKey() + " shortage detected",
                        "SHORTAGE",
                        entry.getValue() - available
                ));
            }
        }

        // Employees ready for allocation
        long readyEmployees = benchEmployees.stream()
                .filter(emp -> emp.getAvailableFrom() == null || 
                        !emp.getAvailableFrom().isAfter(LocalDate.now()))
                .count();

        if (readyEmployees > 0) {
            insights.add(new AIInsightDTO(
                    (int) readyEmployees + " employees can be allocated immediately",
                    "ALLOCATION_READY",
                    (int) readyEmployees
            ));
        }

        // Employees requiring reskilling
        List<EmployeeAttentionDTO> attentionList = getEmployeesRequiringAttention();
        long reskillingNeeded = attentionList.stream()
                .filter(dto -> dto.getAttentionType().equals("UPSKILL"))
                .count();

        if (reskillingNeeded > 0) {
            insights.add(new AIInsightDTO(
                    (int) reskillingNeeded + " employees require reskilling",
                    "RESKILLING_NEEDED",
                    (int) reskillingNeeded
            ));
        }

        return insights.stream().limit(8).collect(Collectors.toList());
    }

    public List<SkillGapDTO> getSkillGapAnalysis() {
        List<Project> openProjects = projectRepository.findByStatus(ProjectStatus.OPEN);
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        
        List<Skill> allSkills = skillRepository.findAll();
        Map<UUID, String> skillNameMap = allSkills.stream().collect(Collectors.toMap(Skill::getId, Skill::getSkillName));
        
        List<EmployeeSkill> allEmployeeSkills = employeeSkillRepository.findAll();
        Map<UUID, List<EmployeeSkill>> skillsByEmployee = allEmployeeSkills.stream()
                .collect(Collectors.groupingBy(EmployeeSkill::getEmployeeId));
        
        List<ProjectRequirement> allRequirements = projectRequirementRepository.findAll();
        Map<UUID, List<ProjectRequirement>> requirementsByProject = allRequirements.stream()
                .collect(Collectors.groupingBy(ProjectRequirement::getProjectId));

        Map<String, Integer> requiredSkills = new HashMap<>();
        Map<String, Integer> availableSkills = new HashMap<>();

        // Calculate required skills
        for (Project project : openProjects) {
            List<ProjectRequirement> requirements = requirementsByProject.getOrDefault(project.getId(), Collections.emptyList());
            for (ProjectRequirement req : requirements) {
                String skillName = skillNameMap.get(req.getSkillId());
                if (skillName != null) {
                    requiredSkills.merge(skillName, req.getRequiredCount(), Integer::sum);
                }
            }
        }

        // Calculate available skills
        for (Employee employee : benchEmployees) {
            List<EmployeeSkill> empSkills = skillsByEmployee.getOrDefault(employee.getId(), Collections.emptyList());
            for (EmployeeSkill empSkill : empSkills) {
                String skillName = skillNameMap.get(empSkill.getSkillId());
                if (skillName != null) {
                    availableSkills.merge(skillName, 1, Integer::sum);
                }
            }
        }

        // Calculate gaps
        List<SkillGapDTO> gaps = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : requiredSkills.entrySet()) {
            int available = availableSkills.getOrDefault(entry.getKey(), 0);
            int gap = Math.max(0, entry.getValue() - available);
            gaps.add(new SkillGapDTO(entry.getKey(), entry.getValue(), available, gap));
        }

        return gaps.stream()
                .sorted((a, b) -> Integer.compare(b.getGap(), a.getGap()))
                .limit(10)
                .collect(Collectors.toList());
    }

    public List<CostSavingDTO> getCostSavingSuggestions() {
        List<CostSavingDTO> suggestions = new ArrayList<>();
        List<Employee> allocatedEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.ALLOCATED);
        List<Project> openProjects = projectRepository.findByStatus(ProjectStatus.OPEN);
        
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, List<Assignment>> assignmentsByEmployee = allAssignments.stream()
                .collect(Collectors.groupingBy(Assignment::getEmployeeId));
                
        List<ProjectRequirement> allRequirements = projectRequirementRepository.findAll();
        Map<UUID, List<ProjectRequirement>> reqsByProject = allRequirements.stream()
                .collect(Collectors.groupingBy(ProjectRequirement::getProjectId));

        for (Employee employee : allocatedEmployees) {
            List<Assignment> assignments = assignmentsByEmployee.getOrDefault(employee.getId(), Collections.emptyList());
            if (assignments.isEmpty()) continue;

            Assignment currentAssignment = assignments.get(0);
            Project currentProject = projectRepository.findById(currentAssignment.getProjectId()).orElse(null);
            if (currentProject == null) continue;

            // Find similar projects with lower budget
            for (Project project : openProjects) {
                if (project.getId().equals(currentProject.getId())) continue;
                
                List<ProjectRequirement> currentReqs = reqsByProject.getOrDefault(currentProject.getId(), Collections.emptyList());
                List<ProjectRequirement> targetReqs = reqsByProject.getOrDefault(project.getId(), Collections.emptyList());
                
                if (currentReqs.size() > 0 && targetReqs.size() > 0) {
                    double monthlySavings = (employee.getCtc() != null ? employee.getCtc() / 12.0 : 0.0) * 0.15;
                    
                    suggestions.add(new CostSavingDTO(
                            employee.getId(),
                            employee.getName(),
                            currentProject.getName(),
                            project.getName(),
                            monthlySavings
                    ));
                }
            }
        }

        return suggestions.stream().limit(5).collect(Collectors.toList());
    }

    public List<UpcomingBenchDTO> getUpcomingBenchEmployees() {
        List<UpcomingBenchDTO> upcoming = new ArrayList<>();
        List<Employee> allocatedEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.ALLOCATED);
        LocalDate today = LocalDate.now();
        LocalDate twoWeeksLater = today.plusWeeks(2);
        
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, List<Assignment>> assignmentsByEmployee = allAssignments.stream()
                .collect(Collectors.groupingBy(Assignment::getEmployeeId));

        for (Employee employee : allocatedEmployees) {
            List<Assignment> assignments = assignmentsByEmployee.getOrDefault(employee.getId(), Collections.emptyList())
                    .stream()
                    .filter(a -> a.getStatus() == com.optibench.model.enums.AssignmentStatus.ACTIVE)
                    .collect(Collectors.toList());
                    
            if (assignments.isEmpty()) continue;
            
            Assignment activeAssignment = assignments.get(0);
            if (activeAssignment.getEndDate() == null) continue;
            
            // Include employees available within the next 2 weeks
            if (activeAssignment.getEndDate().isAfter(twoWeeksLater)) continue;

            String currentProject = projectRepository.findById(activeAssignment.getProjectId())
                            .map(Project::getName)
                            .orElse("Unknown");

            int daysUntilAvailable = (int) ChronoUnit.DAYS.between(today, activeAssignment.getEndDate());

            upcoming.add(new UpcomingBenchDTO(
                employee.getId(),
                employee.getName(),
                currentProject,
                activeAssignment.getEndDate(),
                daysUntilAvailable,
                employee.getExperience()
            ));
        }

        return upcoming.stream()
                .sorted(Comparator.comparingInt(UpcomingBenchDTO::getDaysUntilAvailable))
                .limit(20)
                .collect(Collectors.toList());
    }

    public List<HiringRecommendationDTO> getHiringRecommendations() {
        List<HiringRecommendationDTO> recommendations = new ArrayList<>();
        List<SkillGapDTO> skillGaps = getSkillGapAnalysis();

        for (SkillGapDTO gap : skillGaps) {
            if (gap.getGap() > 0) {
                recommendations.add(new HiringRecommendationDTO(
                        gap.getSkillName(),
                        gap.getGap(),
                        "Demand exceeds supply by " + gap.getGap() + " positions"
                ));
            }
        }

        return recommendations.stream().limit(5).collect(Collectors.toList());
    }

    public List<EmployeeReplacementDTO> getEmployeeReplacements() {
        List<EmployeeReplacementDTO> replacements = new ArrayList<>();
        List<Employee> allocatedEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.ALLOCATED);
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        
        List<PerformanceRecord> allRecords = performanceRecordRepository.findAll();
        Map<UUID, List<PerformanceRecord>> recordsByEmployee = allRecords.stream()
                .collect(Collectors.groupingBy(PerformanceRecord::getEmployeeId));
                
        List<EmployeeSkill> allEmployeeSkills = employeeSkillRepository.findAll();
        Map<UUID, List<EmployeeSkill>> skillsByEmployee = allEmployeeSkills.stream()
                .collect(Collectors.groupingBy(EmployeeSkill::getEmployeeId));

        for (Employee allocatedEmp : allocatedEmployees) {
            List<PerformanceRecord> allocatedRecords = recordsByEmployee.getOrDefault(allocatedEmp.getId(), new ArrayList<>());
            Integer allocatedScore = 70;
            if (!allocatedRecords.isEmpty()) {
                allocatedRecords.sort(Comparator.comparing(PerformanceRecord::getReviewDate));
                Double score = allocatedRecords.get(allocatedRecords.size() - 1).getAggregateScore();
                if (score != null) allocatedScore = score.intValue();
            }

            if (allocatedScore >= 70) continue; // Only suggest replacement for underperformers

            List<EmployeeSkill> allocatedSkills = skillsByEmployee.getOrDefault(allocatedEmp.getId(), Collections.emptyList());

            for (Employee benchEmp : benchEmployees) {
                List<PerformanceRecord> benchRecords = recordsByEmployee.getOrDefault(benchEmp.getId(), new ArrayList<>());
                Integer benchScore = 70;
                if (!benchRecords.isEmpty()) {
                    benchRecords.sort(Comparator.comparing(PerformanceRecord::getReviewDate));
                    Double score = benchRecords.get(benchRecords.size() - 1).getAggregateScore();
                    if (score != null) benchScore = score.intValue();
                }

                if (benchScore <= allocatedScore) continue; // Only suggest better performers

                List<EmployeeSkill> benchSkills = skillsByEmployee.getOrDefault(benchEmp.getId(), Collections.emptyList());

                // Calculate skill overlap
                long skillOverlap = allocatedSkills.stream()
                        .filter(as -> benchSkills.stream()
                                .anyMatch(bs -> bs.getSkillId().equals(as.getSkillId())))
                        .count();

                if (skillOverlap >= allocatedSkills.size() * 0.7) {
                    int confidence = Math.min(95, 70 + (int) (skillOverlap * 5));
                    List<String> reasons = new ArrayList<>();
                    reasons.add("Better performance score (" + benchScore + "% vs " + allocatedScore + "%)");
                    reasons.add("Strong skill overlap (" + skillOverlap + " matching skills)");
                    reasons.add("Currently available on bench");

                    replacements.add(new EmployeeReplacementDTO(
                            allocatedEmp.getId(),
                            allocatedEmp.getName(),
                            allocatedScore,
                            benchEmp.getId(),
                            benchEmp.getName(),
                            benchScore,
                            confidence,
                            reasons
                    ));
                    break;
                }
            }
        }

        return replacements.stream()
                .sorted((a, b) -> Integer.compare(b.getConfidence(), a.getConfidence()))
                .limit(5)
                .collect(Collectors.toList());
    }
}
