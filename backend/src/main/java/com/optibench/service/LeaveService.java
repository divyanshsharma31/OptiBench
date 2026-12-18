package com.optibench.service;

import com.optibench.model.Employee;
import com.optibench.model.LeaveRequest;
import com.optibench.model.User;
import com.optibench.model.enums.LeaveStatus;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.LeaveRequestRepository;
import com.optibench.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public LeaveService(LeaveRequestRepository leaveRequestRepository, UserRepository userRepository, EmployeeRepository employeeRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    public LeaveRequest createLeaveRequest(UUID currentUserId, LocalDate start, LocalDate end, String reason) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getEmployeeId() == null) {
            throw new RuntimeException("User is not associated with an employee");
        }

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployeeId(user.getEmployeeId());
        leaveRequest.setStartDate(start);
        leaveRequest.setEndDate(end);
        leaveRequest.setReason(reason);
        leaveRequest.setStatus(LeaveStatus.PENDING);

        return leaveRequestRepository.save(leaveRequest);
    }

    public LeaveRequest updateStatus(UUID leaveId, LeaveStatus status) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        leaveRequest.setStatus(status);
        return leaveRequestRepository.save(leaveRequest);
    }

    public List<LeaveRequest> getMyLeaves(UUID currentUserId) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getEmployeeId() == null) {
            throw new RuntimeException("User is not associated with an employee");
        }

        return leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(user.getEmployeeId());
    }

    public List<Map<String, Object>> getAllLeavesWithEmployeeDetails() {
        List<LeaveRequest> leaves = leaveRequestRepository.findAllByOrderByCreatedAtDesc();

        return leaves.stream().map(leave -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", leave.getId());
            map.put("employeeId", leave.getEmployeeId());
            map.put("startDate", leave.getStartDate());
            map.put("endDate", leave.getEndDate());
            map.put("reason", leave.getReason());
            map.put("status", leave.getStatus());
            map.put("createdAt", leave.getCreatedAt());

            Optional<Employee> employeeOpt = employeeRepository.findById(leave.getEmployeeId());
            if (employeeOpt.isPresent()) {
                Employee employee = employeeOpt.get();
                map.put("employeeName", employee.getName());
                map.put("employeeEmail", employee.getEmail());
            } else {
                map.put("employeeName", "Unknown");
                map.put("employeeEmail", "Unknown");
            }

            return map;
        }).collect(Collectors.toList());
    }
}
