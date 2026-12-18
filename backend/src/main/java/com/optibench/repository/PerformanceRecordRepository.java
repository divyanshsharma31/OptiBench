package com.optibench.repository;

import com.optibench.model.PerformanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PerformanceRecordRepository extends JpaRepository<PerformanceRecord, UUID> {
    
    List<PerformanceRecord> findByEmployeeId(UUID employeeId);
    
    List<PerformanceRecord> findByEmployeeIdOrderByReviewDateDescCreatedAtDesc(UUID employeeId);
    
    List<PerformanceRecord> findByProjectId(UUID projectId);
}
