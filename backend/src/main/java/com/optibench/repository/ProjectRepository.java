package com.optibench.repository;

import com.optibench.model.Project;
import com.optibench.model.enums.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
    
    List<Project> findByStatus(ProjectStatus status);
    
    List<Project> findByStatusOrderByPriorityDesc(ProjectStatus status);
}
