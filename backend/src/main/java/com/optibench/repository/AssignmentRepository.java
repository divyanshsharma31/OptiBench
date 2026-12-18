package com.optibench.repository;

import com.optibench.model.Assignment;
import com.optibench.model.enums.AssignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, UUID> {
    
    List<Assignment> findByEmployeeId(UUID employeeId);
    
    List<Assignment> findByProjectId(UUID projectId);
    
    List<Assignment> findByEmployeeIdAndStatus(UUID employeeId, AssignmentStatus status);
}
