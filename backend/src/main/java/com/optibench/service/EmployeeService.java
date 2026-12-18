package com.optibench.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.optibench.dto.AssignmentResponseDTO;
import com.optibench.dto.EmployeeDTO;
import com.optibench.dto.EmployeeSkillDTO;
import com.optibench.model.Assignment;
import com.optibench.model.Employee;
import com.optibench.model.EmployeeSkill;
import com.optibench.model.Project;
import com.optibench.model.Skill;
import com.optibench.model.enums.AssignmentStatus;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.model.enums.UserRole;
import com.optibench.repository.AssignmentRepository;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.EmployeeSkillRepository;
import com.optibench.repository.ProjectRepository;
import com.optibench.repository.SkillRepository;

@Service
@Transactional
public class EmployeeService {
    
    private final EmployeeRepository employeeRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final SkillRepository skillRepository;
    private final AssignmentRepository assignmentRepository;
    private final ProjectRepository projectRepository;
    private final UserService userService;
    
    public EmployeeService(EmployeeRepository employeeRepository, EmployeeSkillRepository employeeSkillRepository,
                          SkillRepository skillRepository, AssignmentRepository assignmentRepository,
                          ProjectRepository projectRepository, UserService userService) {
        this.employeeRepository = employeeRepository;
        this.employeeSkillRepository = employeeSkillRepository;
        this.skillRepository = skillRepository;
        this.assignmentRepository = assignmentRepository;
        this.projectRepository = projectRepository;
        this.userService = userService;
    }

    @jakarta.annotation.PostConstruct
    public void syncExistingEmployeesToUsers() {
        // Automatically create user accounts for all existing employees who don't have one
        List<Employee> allEmployees = employeeRepository.findAll();
        int createdCount = 0;
        for (Employee emp : allEmployees) {
            try {
                // If they don't have an account, this creates one and assigns them an initial random password.
                userService.createUser(emp.getEmail(), UserRole.EMPLOYEE, emp.getId());
                createdCount++;
            } catch (Exception e) {
                // Account already exists or other error, safely ignore
            }
        }
        if (createdCount > 0) {
            System.out.println("=========================================================");
            System.out.println("SUCCESS: Automatically generated " + createdCount + " missing login accounts for existing employees!");
            System.out.println("=========================================================");
        }
    }
    
    public List<EmployeeDTO> getAllEmployees() {
        return mapToDTOBatch(employeeRepository.findAllByOrderByCreatedAtDescNameAsc());
    }
    
    public EmployeeDTO getEmployeeById(UUID id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        return mapToDTO(employee);
    }
    
    public List<EmployeeDTO> getEmployeesByStatus(EmployeeStatus status) {
        return mapToDTOBatch(employeeRepository.findByCurrentStatus(status));
    }
    
    public List<EmployeeDTO> getAvailableBenchEmployees() {
        return mapToDTOBatch(employeeRepository.findAvailableBenchEmployees());
    }
    
    public EmployeeDTO createEmployee(EmployeeDTO employeeDTO) {
        if (employeeRepository.existsByEmail(employeeDTO.getEmail())) {
            throw new RuntimeException("Employee with this email already exists");
        }
        
        Employee employee = mapToEntity(employeeDTO);
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        employee = employeeRepository.save(employee);
        
        String tempPassword = userService.createUser(employee.getEmail(), UserRole.EMPLOYEE, employee.getId());
        
        if (employeeDTO.getSkills() != null && !employeeDTO.getSkills().isEmpty()) {
            for (EmployeeSkillDTO skillDTO : employeeDTO.getSkills()) {
                EmployeeSkill employeeSkill = new EmployeeSkill();
                employeeSkill.setEmployeeId(employee.getId());
                employeeSkill.setSkillId(skillDTO.getSkillId());
                employeeSkill.setProficiencyLevel(skillDTO.getProficiencyLevel());
                employeeSkill.setYearsOfExperience(skillDTO.getYearsOfExperience());
                employeeSkill.setLastValidated(skillDTO.getLastValidated());
                employeeSkill.setCertificationUrl(skillDTO.getCertificationUrl());
                employeeSkillRepository.save(employeeSkill);
            }
        }
        
        EmployeeDTO dto = mapToDTO(employee);
        dto.setTemporaryPassword(tempPassword);
        return dto;
    }
    
    public EmployeeDTO updateEmployee(UUID id, EmployeeDTO employeeDTO) {
        Employee existingEmployee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        existingEmployee.setName(employeeDTO.getName());
        existingEmployee.setEmail(employeeDTO.getEmail());
        existingEmployee.setExperience(employeeDTO.getExperience());
        existingEmployee.setDesignation(employeeDTO.getDesignation());
        existingEmployee.setLocation(employeeDTO.getLocation());
        existingEmployee.setCurrentStatus(employeeDTO.getCurrentStatus());
        existingEmployee.setAvailableFrom(employeeDTO.getAvailableFrom());
        existingEmployee.setCtc(employeeDTO.getCtc());
        existingEmployee.setPhotoUrl(employeeDTO.getPhotoUrl());
        existingEmployee.setResumeUrl(employeeDTO.getResumeUrl());
        existingEmployee.setUpdatedAt(LocalDateTime.now());
    
        existingEmployee = employeeRepository.save(existingEmployee);
        
        employeeSkillRepository.deleteByEmployeeId(id);
        if (employeeDTO.getSkills() != null && !employeeDTO.getSkills().isEmpty()) {
            for (EmployeeSkillDTO skillDTO : employeeDTO.getSkills()) {
                EmployeeSkill employeeSkill = new EmployeeSkill();
                employeeSkill.setEmployeeId(existingEmployee.getId());
                employeeSkill.setSkillId(skillDTO.getSkillId());
                employeeSkill.setProficiencyLevel(skillDTO.getProficiencyLevel());
                employeeSkill.setYearsOfExperience(skillDTO.getYearsOfExperience());
                employeeSkill.setLastValidated(skillDTO.getLastValidated());
                employeeSkill.setCertificationUrl(skillDTO.getCertificationUrl());
                employeeSkillRepository.save(employeeSkill);
            }
        }
        
        return mapToDTO(existingEmployee);
    }
    
    public void deleteEmployee(UUID id) {
        Employee existingEmployee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        userService.getUserByEmail(existingEmployee.getEmail())
                   .ifPresent(user -> userService.deleteUser(user.getId()));
                   
        employeeSkillRepository.deleteByEmployeeId(id);
        employeeRepository.deleteById(id);
    }
    
    public AssignmentResponseDTO assignProjectToEmployee(UUID employeeId, UUID projectId, String assignedBy, boolean force) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        if (project.getBudgetedHeadcount() != null && project.getBudgetedHeadcount() > 0) {
            List<Assignment> currentAssignments = assignmentRepository.findByProjectId(projectId);
            long activeCount = currentAssignments.stream()
                    .filter(a -> a.getStatus() == AssignmentStatus.ACTIVE)
                    .count();
            
            if (activeCount >= project.getBudgetedHeadcount() && !force) {
                return new AssignmentResponseDTO(false, true, "Project '" + project.getName() + "' has reached its maximum headcount of " + 
                       project.getBudgetedHeadcount() + ". Currently assigned: " + activeCount + " employees. Assign anyway?");
            }
        }
        
        List<Assignment> existingAssignments = assignmentRepository.findByEmployeeIdAndStatus(
                employeeId, AssignmentStatus.ACTIVE);
        
        if (!existingAssignments.isEmpty()) {
            Assignment existingAssignment = existingAssignments.get(0);
            Project existingProject = projectRepository.findById(existingAssignment.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Existing project not found"));
            return new AssignmentResponseDTO(false, false, "Employee is already assigned to project: " + existingProject.getName() + 
                   " (since " + existingAssignment.getStartDate() + "). " +
                   "Please replace them from the existing project or find someone else.");
        }
        
        Assignment assignment = new Assignment();
        assignment.setEmployeeId(employeeId);
        assignment.setProjectId(projectId);
        assignment.setStartDate(java.time.LocalDate.now());
        assignment.setStatus(AssignmentStatus.ACTIVE);
        assignment.setAssignedBy(assignedBy);
        assignment.setCreatedAt(java.time.LocalDate.now());
        assignment.setUpdatedAt(java.time.LocalDate.now());
        assignmentRepository.save(assignment);
        
        if (employee.getCurrentStatus() == EmployeeStatus.BENCH) {
            employee.setCurrentStatus(EmployeeStatus.ALLOCATED);
            employee.setUpdatedAt(LocalDateTime.now());
            employeeRepository.save(employee);
        }
        
        return new AssignmentResponseDTO(true, false, "Employee successfully assigned to project: " + project.getName());
    }

    public void unassignEmployee(UUID assignmentId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        if (assignment.getStatus() != AssignmentStatus.ACTIVE) {
            throw new RuntimeException("Assignment is not active");
        }
        
        assignment.setStatus(AssignmentStatus.COMPLETED);
        assignment.setEndDate(java.time.LocalDate.now());
        assignment.setUpdatedAt(java.time.LocalDate.now());
        assignmentRepository.save(assignment);
        
        Employee employee = employeeRepository.findById(assignment.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        employee.setCurrentStatus(EmployeeStatus.BENCH);
        employee.setUpdatedAt(LocalDateTime.now());
        employeeRepository.save(employee);
    }
    
    private EmployeeDTO mapToDTO(Employee employee) {
        List<EmployeeSkillDTO> skills = employeeSkillRepository.findByEmployeeId(employee.getId()).stream()
                .map(this::mapEmployeeSkillToDTO)
                .collect(Collectors.toList());
        
        return new EmployeeDTO(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getExperience(),
                employee.getDesignation(),
                employee.getLocation(),
                employee.getCurrentStatus(),
                employee.getAvailableFrom(),
                employee.getCtc(),
                employee.getPhotoUrl(),
                employee.getResumeUrl(),
                employee.getCreatedAt(),
                employee.getUpdatedAt(),
                skills
        );
    }
    
    private List<EmployeeDTO> mapToDTOBatch(List<Employee> employees) {
        if (employees.isEmpty()) {
            return java.util.Collections.emptyList();
        }
        
        List<UUID> empIds = employees.stream().map(Employee::getId).collect(Collectors.toList());
        List<EmployeeSkill> allEmployeeSkills = employeeSkillRepository.findByEmployeeIdIn(empIds);
        List<Skill> allSkills = skillRepository.findAll();
        
        java.util.Map<UUID, String> skillNameMap = allSkills.stream()
                .collect(Collectors.toMap(Skill::getId, Skill::getSkillName));
                
        java.util.Map<UUID, List<EmployeeSkill>> skillsByEmployee = allEmployeeSkills.stream()
                .collect(Collectors.groupingBy(EmployeeSkill::getEmployeeId));
                
        return employees.stream().map(employee -> {
            List<EmployeeSkill> empSkills = skillsByEmployee.getOrDefault(employee.getId(), java.util.Collections.emptyList());
            
            List<EmployeeSkillDTO> skillDTOs = empSkills.stream().map(es -> new EmployeeSkillDTO(
                    es.getId(),
                    es.getEmployeeId(),
                    es.getSkillId(),
                    skillNameMap.get(es.getSkillId()),
                    es.getProficiencyLevel(),
                    es.getYearsOfExperience(),
                    es.getLastValidated(),
                    es.getCertificationUrl(),
                    es.getApprovalStatus() != null ? es.getApprovalStatus().name() : null,
                    employee.getName()
            )).collect(Collectors.toList());
            
            return new EmployeeDTO(
                    employee.getId(),
                    employee.getName(),
                    employee.getEmail(),
                    employee.getExperience(),
                    employee.getDesignation(),
                    employee.getLocation(),
                    employee.getCurrentStatus(),
                    employee.getAvailableFrom(),
                    employee.getCtc(),
                    employee.getPhotoUrl(),
                    employee.getResumeUrl(),
                    employee.getCreatedAt(),
                    employee.getUpdatedAt(),
                    skillDTOs
            );
        }).collect(Collectors.toList());
    }
    
    private Employee mapToEntity(EmployeeDTO dto) {
        Employee employee = new Employee();
        employee.setName(dto.getName());
        employee.setEmail(dto.getEmail());
        employee.setExperience(dto.getExperience());
        employee.setDesignation(dto.getDesignation());
        employee.setLocation(dto.getLocation());
        employee.setCurrentStatus(dto.getCurrentStatus());
        employee.setAvailableFrom(dto.getAvailableFrom());
        employee.setCtc(dto.getCtc());
        employee.setPhotoUrl(emptyToNull(dto.getPhotoUrl()));
        employee.setResumeUrl(emptyToNull(dto.getResumeUrl()));
        return employee;
    }
    
    private String emptyToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
    
    private EmployeeSkillDTO mapEmployeeSkillToDTO(EmployeeSkill employeeSkill) {
        Skill skill = skillRepository.findById(employeeSkill.getSkillId()).orElse(null);
        Employee employee = employeeRepository.findById(employeeSkill.getEmployeeId()).orElse(null);
        return new EmployeeSkillDTO(
                employeeSkill.getId(),
                employeeSkill.getEmployeeId(),
                employeeSkill.getSkillId(),
                skill != null ? skill.getSkillName() : null,
                employeeSkill.getProficiencyLevel(),
                employeeSkill.getYearsOfExperience(),
                employeeSkill.getLastValidated(),
                employeeSkill.getCertificationUrl(),
                employeeSkill.getApprovalStatus() != null ? employeeSkill.getApprovalStatus().name() : null,
                employee != null ? employee.getName() : null
        );
    }
    
    public EmployeeSkillDTO addSkillToMyProfile(UUID employeeId, UUID skillId, Integer proficiency, String certificationUrl) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new RuntimeException("Skill not found"));
        
        EmployeeSkill employeeSkill = new EmployeeSkill();
        employeeSkill.setEmployeeId(employeeId);
        employeeSkill.setSkillId(skillId);
        employeeSkill.setProficiencyLevel(proficiency);
        employeeSkill.setCertificationUrl(certificationUrl);
        
        if (certificationUrl == null || certificationUrl.isBlank()) {
            employeeSkill.setApprovalStatus(com.optibench.model.enums.SkillApprovalStatus.UNVERIFIED);
        } else {
            employeeSkill.setApprovalStatus(com.optibench.model.enums.SkillApprovalStatus.PENDING);
        }
        
        employeeSkill = employeeSkillRepository.save(employeeSkill);
        return mapEmployeeSkillToDTO(employeeSkill);
    }

    public List<EmployeeSkillDTO> getPendingSkillApprovals() {
        return employeeSkillRepository.findByApprovalStatusOrderByUpdatedAtDesc(com.optibench.model.enums.SkillApprovalStatus.PENDING)
                .stream()
                .map(this::mapEmployeeSkillToDTO)
                .collect(Collectors.toList());
    }

    public EmployeeSkillDTO updateSkillApprovalStatus(UUID employeeSkillId, com.optibench.model.enums.SkillApprovalStatus status) {
        EmployeeSkill employeeSkill = employeeSkillRepository.findById(employeeSkillId)
                .orElseThrow(() -> new RuntimeException("EmployeeSkill not found"));
        
        employeeSkill.setApprovalStatus(status);
        employeeSkill = employeeSkillRepository.save(employeeSkill);
        return mapEmployeeSkillToDTO(employeeSkill);
    }
    
    public List<com.optibench.dto.ProjectAssignmentDTO> getProjectAssignments(UUID projectId) {
        List<Assignment> assignments = assignmentRepository.findByProjectId(projectId);
        return assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.ACTIVE)
                .map(a -> {
                    Employee employee = employeeRepository.findById(a.getEmployeeId()).orElse(null);
                    if (employee == null) return null;
                    
                    return new com.optibench.dto.ProjectAssignmentDTO(
                            a.getId(),
                            employee.getId(),
                            employee.getName(),
                            employee.getDesignation(),
                            a.getStartDate(),
                            null,
                            java.util.Collections.emptyList(),
                            java.util.Collections.emptyList()
                    );
                })
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toList());
    }

    public List<com.optibench.dto.EmployeeAssignmentDTO> getEmployeeAssignments(UUID employeeId) {
        List<Assignment> assignments = assignmentRepository.findByEmployeeIdAndStatus(employeeId, AssignmentStatus.ACTIVE);
        return assignments.stream()
                .map(a -> {
                    Project project = projectRepository.findById(a.getProjectId()).orElse(null);
                    if (project == null) return null;
                    return new com.optibench.dto.EmployeeAssignmentDTO(
                            a.getId(),
                            project.getId(),
                            project.getName(),
                            project.getClient(),
                            a.getStartDate(),
                            a.getEndDate(),
                            a.getStatus() == AssignmentStatus.ACTIVE
                    );
                })
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toList());
    }
}
