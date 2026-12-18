package com.optibench.repository;

import com.optibench.model.User;
import com.optibench.model.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<User> findByEmployeeId(UUID employeeId);
    List<User> findByRoleInAndEnabledTrue(List<UserRole> roles);
}
