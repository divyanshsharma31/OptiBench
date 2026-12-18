package com.optibench.service;

import com.optibench.dto.MatchResultDTO;
import com.optibench.model.*;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {
    
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final ProjectRequirementRepository projectRequirementRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final SkillRepository skillRepository;
    private final PerformanceRecordRepository performanceRecordRepository;
    
    public MatchingService(EmployeeRepository employeeRepository, ProjectRepository projectRepository,
                           ProjectRequirementRepository projectRequirementRepository,
                           EmployeeSkillRepository employeeSkillRepository, SkillRepository skillRepository,
                           PerformanceRecordRepository performanceRecordRepository) {
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
        this.projectRequirementRepository = projectRequirementRepository;
        this.employeeSkillRepository = employeeSkillRepository;
        this.skillRepository = skillRepository;
        this.performanceRecordRepository = performanceRecordRepository;
    }
    
    // Weights for matching algorithm
    private static final double SKILL_WEIGHT = 0.50;
    private static final double EXPERIENCE_WEIGHT = 0.20;
    private static final double AVAILABILITY_WEIGHT = 0.20;
    private static final double PERFORMANCE_WEIGHT = 0.10;
    
    public List<MatchResultDTO> findMatchesForProject(UUID projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        List<ProjectRequirement> requirements = projectRequirementRepository.findByProjectId(projectId);
        List<Employee> benchEmployees = employeeRepository.findByCurrentStatus(EmployeeStatus.BENCH);
        
        if (requirements.isEmpty()) {
            return List.of();
        }
        
        if (benchEmployees.isEmpty()) {
            return List.of();
        }
        
        return benchEmployees.stream()
                .map(employee -> calculateMatchScore(employee, project, requirements))
                .filter(match -> match.getMatchingSkills() != null && !match.getMatchingSkills().isEmpty())
                .filter(match -> match.getMatchScore() >= 25.0)
                .sorted((a, b) -> Double.compare(b.getMatchScore(), a.getMatchScore()))
                .collect(Collectors.toList());
    }
    
    private MatchResultDTO calculateMatchScore(Employee employee, Project project, List<ProjectRequirement> requirements) {
        // Get employee skills
        List<EmployeeSkill> employeeSkills = employeeSkillRepository.findByEmployeeId(employee.getId());
        Map<UUID, EmployeeSkill> skillMap = employeeSkills.stream()
                .collect(Collectors.toMap(EmployeeSkill::getSkillId, es -> es));
        
        List<UUID> requiredSkillIds = requirements.stream()
                .map(ProjectRequirement::getSkillId)
                .collect(Collectors.toList());
        Map<UUID, Skill> requiredSkillMap = skillRepository.findAllById(requiredSkillIds).stream()
                .collect(Collectors.toMap(Skill::getId, s -> s));
        
        // Calculate skill score
        double skillScore = calculateSkillScore(requirements, skillMap);
        
        // Calculate experience score
        double experienceScore = calculateExperienceScore(employee, project);
        
        // Calculate availability score
        double availabilityScore = calculateAvailabilityScore(employee, project);
        
        // Calculate performance score
        double performanceScore = calculatePerformanceScore(employee.getId());
        
        // Calculate total match score
        double totalScore = (skillScore * SKILL_WEIGHT) + 
                           (experienceScore * EXPERIENCE_WEIGHT) + 
                           (availabilityScore * AVAILABILITY_WEIGHT) + 
                           (performanceScore * PERFORMANCE_WEIGHT);
        
        // Find missing and matching skills
        List<String> missingSkills = new ArrayList<>();
        List<String> matchingSkills = new ArrayList<>();
        
        for (ProjectRequirement req : requirements) {
            Skill skill = requiredSkillMap.get(req.getSkillId());
            if (skill != null) {
                EmployeeSkill empSkill = skillMap.get(req.getSkillId());
                if (empSkill == null || empSkill.getProficiencyLevel() < req.getRequiredLevel()) {
                    missingSkills.add(skill.getSkillName());
                } else {
                    matchingSkills.add(skill.getSkillName());
                }
            }
        }
        
        // Calculate estimated training days
        int estimatedTrainingDays = calculateTrainingDays(missingSkills, requirements, skillMap);
        
        // Generate recommendation and fit status (thresholds are 0–100 scale)
        double scorePercent = totalScore * 100.0;
        String fitStatus = determineFitStatus(scorePercent, missingSkills, matchingSkills);
        String recommendation = generateRecommendation(scorePercent, missingSkills, matchingSkills);
        
        return new MatchResultDTO(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getExperience(),
                employee.getDesignation(),
                Math.round(totalScore * 10000.0) / 100.0,
                Math.round(skillScore * 10000.0) / 100.0,
                Math.round(experienceScore * 10000.0) / 100.0,
                Math.round(availabilityScore * 10000.0) / 100.0,
                Math.round(performanceScore * 10000.0) / 100.0,
                missingSkills,
                matchingSkills,
                fitStatus,
                recommendation,
                estimatedTrainingDays
        );
    }
    
    private double calculateSkillScore(List<ProjectRequirement> requirements, Map<UUID, EmployeeSkill> skillMap) {
        if (requirements.isEmpty()) return 1.0;
        
        double totalScore = 0;
        int count = 0;
        
        for (ProjectRequirement req : requirements) {
            EmployeeSkill empSkill = skillMap.get(req.getSkillId());
            if (empSkill != null) {
                double ratio = (double) empSkill.getProficiencyLevel() / req.getRequiredLevel();
                totalScore += Math.min(ratio, 1.0);
            }
            count++;
        }
        
        return count > 0 ? totalScore / count : 0;
    }
    
    private double calculateExperienceScore(Employee employee, Project project) {
        // For MVP, assume 3 years is ideal experience
        double idealExperience = 3.0;
        if (employee.getExperience() == null) return 0.5;
        
        double ratio = employee.getExperience() / idealExperience;
        return Math.min(ratio, 1.0);
    }
    
    private double calculateAvailabilityScore(Employee employee, Project project) {
        if (project.getStartDate() == null) return 1.0;
        
        LocalDate today = LocalDate.now();
        LocalDate projectStart = project.getStartDate();
        LocalDate availableFrom = employee.getAvailableFrom() != null ? employee.getAvailableFrom() : today;
        
        if (availableFrom.isBefore(projectStart) || availableFrom.isEqual(projectStart)) {
            return 1.0; // Available on time
        } else if (availableFrom.isBefore(projectStart.plusWeeks(2))) {
            return 0.5; // Available within 2 weeks
        } else {
            return 0.0; // Not available in time
        }
    }
    
    private double calculatePerformanceScore(UUID employeeId) {
        List<PerformanceRecord> records = performanceRecordRepository.findByEmployeeId(employeeId);
        
        if (records.isEmpty()) return 0.7; // Default score for new employees
        
        // Get the most recent record
        PerformanceRecord latest = records.get(records.size() - 1);
        if (latest.getAggregateScore() != null) {
            return latest.getAggregateScore() / 100.0;
        }
        
        return 0.7;
    }
    
    private int calculateTrainingDays(List<String> missingSkills, List<ProjectRequirement> requirements, Map<UUID, EmployeeSkill> skillMap) {
        if (missingSkills.isEmpty()) return 0;

        int totalDays = 0;
        for (ProjectRequirement req : requirements) {
            Skill skill = skillRepository.findById(req.getSkillId()).orElse(null);
            if (skill == null || !missingSkills.contains(skill.getSkillName())) {
                continue;
            }

            EmployeeSkill empSkill = skillMap.get(req.getSkillId());
            int currentLevel = empSkill != null ? empSkill.getProficiencyLevel() : 0;
            int gap = Math.max(0, req.getRequiredLevel() - currentLevel);
            if (gap > 0) {
                int baseDays = skill.getAvgTrainingDays() != null ? skill.getAvgTrainingDays() : 14;
                totalDays += baseDays + (gap * 2);
            }
        }
        return totalDays;
    }
    
    private String determineFitStatus(double score, List<String> missingSkills, List<String> matchingSkills) {
        if (matchingSkills.isEmpty()) {
            return "Not Recommended";
        }
        if (score >= 80) {
            return "Ready";
        } else if (score >= 65) {
            return "Close";
        } else if (score >= 50) {
            return "Trainable";
        } else if (score >= 40) {
            return "Waitlisted";
        }
        return "Not Recommended";
    }
    
    private String generateRecommendation(double score, List<String> missingSkills, List<String> matchingSkills) {
        if (matchingSkills.isEmpty()) {
            return "Not suitable - lacks project skills.";
        }
        if (score >= 80) {
            return "Ready for direct assignment.";
        } else if (score >= 65) {
            return "Ready with minor skill upgrades.";
        } else if (score >= 50) {
            return "Close to fit; short training recommended.";
        } else if (score >= 40) {
            return "Waitlisted; additional training needed.";
        } else {
            return "Not recommended for this project.";
        }
    }
}
