package com.optibench.service;

import com.optibench.dto.ProjectDTO;
import com.optibench.dto.ProjectRequirementDTO;
import com.optibench.model.Project;
import com.optibench.model.ProjectRequirement;
import com.optibench.model.Skill;
import com.optibench.model.enums.ProjectStatus;
import com.optibench.repository.ProjectRepository;
import com.optibench.repository.ProjectRequirementRepository;
import com.optibench.repository.SkillRepository;
import com.optibench.repository.AssignmentRepository;
import com.optibench.model.Assignment;
import com.optibench.model.enums.AssignmentStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProjectService {
    
    private final ProjectRepository projectRepository;
    private final ProjectRequirementRepository projectRequirementRepository;
    private final SkillRepository skillRepository;
    private final AssignmentRepository assignmentRepository;
    
    public ProjectService(ProjectRepository projectRepository, ProjectRequirementRepository projectRequirementRepository,
                          SkillRepository skillRepository, AssignmentRepository assignmentRepository) {
        this.projectRepository = projectRepository;
        this.projectRequirementRepository = projectRequirementRepository;
        this.skillRepository = skillRepository;
        this.assignmentRepository = assignmentRepository;
    }
    
    public List<ProjectDTO> getAllProjects() {
        return projectRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
    
    public ProjectDTO getProjectById(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        return mapToDTO(project);
    }
    
    public List<ProjectDTO> getProjectsByStatus(ProjectStatus status) {
        return projectRepository.findByStatus(status).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
    
    public List<ProjectDTO> getOpenProjects() {
        return projectRepository.findByStatusOrderByPriorityDesc(ProjectStatus.OPEN).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
    
    public ProjectDTO createProject(ProjectDTO projectDTO) {
        Project project = mapToEntity(projectDTO);
        project = projectRepository.save(project);
        
        if (projectDTO.getRequirements() != null && !projectDTO.getRequirements().isEmpty()) {
            for (ProjectRequirementDTO reqDTO : projectDTO.getRequirements()) {
                ProjectRequirement requirement = new ProjectRequirement();
                requirement.setProjectId(project.getId());
                requirement.setSkillId(reqDTO.getSkillId());
                requirement.setRequiredLevel(reqDTO.getRequiredLevel());
                requirement.setIsMandatory(reqDTO.getIsMandatory() != null ? reqDTO.getIsMandatory() : true);
                requirement.setRequiredCount(reqDTO.getRequiredCount() != null ? reqDTO.getRequiredCount() : 1);
                projectRequirementRepository.save(requirement);
            }
        }
        
        return mapToDTO(project);
    }
    
    public ProjectDTO updateProject(UUID id, ProjectDTO projectDTO) {
        Project existingProject = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        existingProject.setName(projectDTO.getName());
        existingProject.setClient(projectDTO.getClient());
        existingProject.setStartDate(projectDTO.getStartDate());
        existingProject.setEndDate(projectDTO.getEndDate());
        existingProject.setPriority(projectDTO.getPriority());
        existingProject.setStatus(projectDTO.getStatus());
        existingProject.setBudgetedHeadcount(projectDTO.getBudgetedHeadcount());
        existingProject.setDescription(projectDTO.getDescription());
        
        existingProject = projectRepository.save(existingProject);
        
        // Update requirements
        projectRequirementRepository.deleteByProjectId(id);
        if (projectDTO.getRequirements() != null && !projectDTO.getRequirements().isEmpty()) {
            for (ProjectRequirementDTO reqDTO : projectDTO.getRequirements()) {
                ProjectRequirement requirement = new ProjectRequirement();
                requirement.setProjectId(existingProject.getId());
                requirement.setSkillId(reqDTO.getSkillId());
                requirement.setRequiredLevel(reqDTO.getRequiredLevel());
                requirement.setIsMandatory(reqDTO.getIsMandatory() != null ? reqDTO.getIsMandatory() : true);
                requirement.setRequiredCount(reqDTO.getRequiredCount() != null ? reqDTO.getRequiredCount() : 1);
                projectRequirementRepository.save(requirement);
            }
        }
        
        return mapToDTO(existingProject);
    }
    
    public void deleteProject(UUID id) {
        if (!projectRepository.existsById(id)) {
            throw new RuntimeException("Project not found");
        }
        projectRequirementRepository.deleteByProjectId(id);
        projectRepository.deleteById(id);
    }
    
    private ProjectDTO mapToDTO(Project project) {
        List<ProjectRequirementDTO> requirements = projectRequirementRepository.findByProjectId(project.getId()).stream()
                .map(this::mapProjectRequirementToDTO)
                .collect(Collectors.toList());
        
        long activeAssignments = assignmentRepository.findByProjectId(project.getId()).stream()
                .filter(a -> a.getStatus() == AssignmentStatus.ACTIVE)
                .count();
        
        return new ProjectDTO(
                project.getId(),
                project.getName(),
                project.getClient(),
                project.getStartDate(),
                project.getEndDate(),
                project.getPriority(),
                project.getStatus(),
                project.getBudgetedHeadcount(),
                project.getDescription(),
                project.getCreatedAt(),
                project.getUpdatedAt(),
                requirements,
                (int) activeAssignments
        );
    }
    
    private Project mapToEntity(ProjectDTO dto) {
        Project project = new Project();
        project.setName(dto.getName());
        project.setClient(dto.getClient());
        project.setStartDate(dto.getStartDate());
        project.setEndDate(dto.getEndDate());
        project.setPriority(dto.getPriority());
        project.setStatus(dto.getStatus());
        project.setBudgetedHeadcount(dto.getBudgetedHeadcount());
        project.setDescription(emptyToNull(dto.getDescription()));
        return project;
    }
    
    private String emptyToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
    
    private ProjectRequirementDTO mapProjectRequirementToDTO(ProjectRequirement requirement) {
        Skill skill = skillRepository.findById(requirement.getSkillId()).orElse(null);
        return new ProjectRequirementDTO(
                requirement.getId(),
                requirement.getProjectId(),
                requirement.getSkillId(),
                skill != null ? skill.getSkillName() : null,
                requirement.getRequiredLevel(),
                requirement.getIsMandatory(),
                requirement.getRequiredCount()
        );
    }
}
