package com.optibench.service;

import com.optibench.dto.PerformanceRecordDTO;
import com.optibench.model.Employee;
import com.optibench.model.PerformanceRecord;
import com.optibench.model.Project;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.PerformanceRecordRepository;
import com.optibench.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PerformanceService {

    private final PerformanceRecordRepository performanceRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public PerformanceService(PerformanceRecordRepository performanceRecordRepository,
                              EmployeeRepository employeeRepository,
                              ProjectRepository projectRepository) {
        this.performanceRecordRepository = performanceRecordRepository;
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
    }

    @jakarta.annotation.PostConstruct
    public void cleanupBuggyRecords() {
        // Delete records created before the fix that have aggregateScore = 0 or null
        // This resolves the sorting tie-breaker issue in the DB where old records were getting displayed first.
        List<PerformanceRecord> allRecords = performanceRecordRepository.findAll();
        for (PerformanceRecord r : allRecords) {
            if (r.getAggregateScore() == null || r.getAggregateScore() == 0.0) {
                performanceRecordRepository.delete(r);
            }
        }
    }

    public List<PerformanceRecordDTO> getRecordsByEmployee(UUID employeeId) {
        return performanceRecordRepository.findByEmployeeIdOrderByReviewDateDescCreatedAtDesc(employeeId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<PerformanceRecordDTO> getAllRecords() {
        return performanceRecordRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public PerformanceRecordDTO createRecord(PerformanceRecordDTO dto) {
        PerformanceRecord record = new PerformanceRecord();
        record.setEmployeeId(dto.getEmployeeId());
        record.setProjectId(dto.getProjectId());
        record.setSprintScore(dto.getSprintScore());
        record.setTaskCompletion(dto.getTaskCompletion() != null ? dto.getTaskCompletion() : 100.0);
        record.setAttendanceScore(dto.getAttendanceScore() != null ? dto.getAttendanceScore() : 100.0);
        record.setClientRating(dto.getClientRating() != null ? dto.getClientRating() : 5.0);
        record.setBugCount(dto.getBugCount() != null ? dto.getBugCount() : 0);
        record.setDeadlineMisses(dto.getDeadlineMisses() != null ? dto.getDeadlineMisses() : 0);
        
        record.setAggregateScore(dto.getAggregateScore() != null ? dto.getAggregateScore() : calculateAggregateScore(record));
        
        record.setReviewDate(dto.getReviewDate() != null ? dto.getReviewDate() : java.time.LocalDate.now());
        record.setWarningLevel(dto.getWarningLevel() != null ? dto.getWarningLevel() : 0);
        record.setManagerComments(dto.getManagerComments());
        return toDTO(performanceRecordRepository.save(record));
    }

    private double calculateAggregateScore(PerformanceRecord record) {
        double completion = record.getTaskCompletion() != null ? record.getTaskCompletion() : 100.0;
        double attendance = record.getAttendanceScore() != null ? record.getAttendanceScore() : 100.0;
        double rating = record.getClientRating() != null ? record.getClientRating() : 5.0;
        int bugs = record.getBugCount() != null ? record.getBugCount() : 0;
        int deadlineMisses = record.getDeadlineMisses() != null ? record.getDeadlineMisses() : 0;

        // Base score starts at average of completion and attendance
        double score = (completion + attendance) / 2.0;
        
        // Adjust based on client rating (0-5 scale, mapping to +/- 10%)
        score += ((rating - 3.0) / 2.0) * 10.0;
        
        // Deductions
        score -= (bugs * 2.0); // -2% per bug
        score -= (deadlineMisses * 5.0); // -5% per missed deadline
        
        return Math.max(0.0, Math.min(100.0, score));
    }

    private PerformanceRecordDTO toDTO(PerformanceRecord record) {
        String employeeName = employeeRepository.findById(record.getEmployeeId())
                .map(Employee::getName)
                .orElse("Unknown");
        String projectName = projectRepository.findById(record.getProjectId())
                .map(Project::getName)
                .orElse("Unknown");

        return new PerformanceRecordDTO(
                record.getId(),
                record.getEmployeeId(),
                employeeName,
                record.getProjectId(),
                projectName,
                record.getSprintScore(),
                record.getTaskCompletion(),
                record.getAttendanceScore(),
                record.getClientRating(),
                record.getAggregateScore(),
                record.getReviewDate(),
                record.getWarningLevel(),
                record.getBugCount(),
                record.getDeadlineMisses(),
                record.getManagerComments(),
                record.getCreatedAt()
        );
    }
}
