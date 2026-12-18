package com.optibench.repository;

import com.optibench.model.Waitlist;
import com.optibench.model.enums.WaitlistStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface WaitlistRepository extends JpaRepository<Waitlist, UUID> {
    
    List<Waitlist> findByProjectId(UUID projectId);
    
    List<Waitlist> findByEmployeeId(UUID employeeId);
    
    List<Waitlist> findByStatus(WaitlistStatus status);
}
