package com.optibench.repository;

import com.optibench.model.ProjectRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectRequirementRepository extends JpaRepository<ProjectRequirement, UUID> {
    
    List<ProjectRequirement> findByProjectId(UUID projectId);
    
    void deleteByProjectId(UUID projectId);
}
