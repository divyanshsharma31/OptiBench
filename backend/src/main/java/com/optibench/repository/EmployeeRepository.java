package com.optibench.repository;

import com.optibench.model.Employee;
import com.optibench.model.enums.EmployeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, UUID> {
    
    List<Employee> findByCurrentStatus(EmployeeStatus status);
    
    List<Employee> findByCurrentStatusAndAvailableFromBefore(EmployeeStatus status, java.time.LocalDate date);
    
    @Query("SELECT e FROM Employee e WHERE e.currentStatus = 'BENCH' ORDER BY e.availableFrom")
    List<Employee> findAvailableBenchEmployees();
    
    boolean existsByEmail(String email);
    
    java.util.Optional<Employee> findByEmail(String email);
    
    List<Employee> findAllByOrderByCreatedAtDescNameAsc();
}
