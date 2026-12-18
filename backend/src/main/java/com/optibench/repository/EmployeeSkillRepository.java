package com.optibench.repository;

import com.optibench.model.EmployeeSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EmployeeSkillRepository extends JpaRepository<EmployeeSkill, UUID> {
    
    List<EmployeeSkill> findByEmployeeId(UUID employeeId);
    
    List<EmployeeSkill> findByEmployeeIdIn(List<UUID> employeeIds);
    
    List<EmployeeSkill> findBySkillId(UUID skillId);
    
    void deleteByEmployeeId(UUID employeeId);

    List<EmployeeSkill> findByApprovalStatusOrderByUpdatedAtDesc(com.optibench.model.enums.SkillApprovalStatus status);
}
