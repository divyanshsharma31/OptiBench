package com.optibench.config;

import com.optibench.model.Employee;
import com.optibench.model.PerformanceRecord;
import com.optibench.model.Project;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.PerformanceRecordRepository;
import com.optibench.repository.ProjectRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Seeds sample performance records for demo AI analysis (e.g. Rahul with 58% completion, 71% attendance).
 */
@Component
@Order(100)
public class PerformanceDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PerformanceDataSeeder.class);

    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final PerformanceRecordRepository performanceRecordRepository;

    @Value("${seeder.performance.enabled:true}")
    private boolean performanceSeederEnabled;

    public PerformanceDataSeeder(EmployeeRepository employeeRepository,
                                 ProjectRepository projectRepository,
                                 PerformanceRecordRepository performanceRecordRepository) {
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
        this.performanceRecordRepository = performanceRecordRepository;
    }

    @Override
    public void run(String... args) {
        if (!performanceSeederEnabled) {
            return;
        }

        List<Project> projects = projectRepository.findAll();
        if (projects.isEmpty()) {
            log.info("No projects found — skipping performance seeder.");
            return;
        }

        Project defaultProject = projects.get(0);

        if (performanceRecordRepository.count() > 0) {
            seedRahulIfMissing(defaultProject);
            log.debug("Performance records exist — ensured Rahul demo record is present.");
            return;
        }

        seedRahulDemo(defaultProject);
        seedVariedSamples(projects);
        log.info("Seeded sample performance records for AI analysis demo.");
    }

    private void seedRahulIfMissing(Project project) {
        employeeRepository.findAll().stream()
                .filter(e -> e.getName() != null && e.getName().toLowerCase().contains("rahul"))
                .findFirst()
                .ifPresent(rahul -> {
                    if (performanceRecordRepository.findByEmployeeId(rahul.getId()).isEmpty()) {
                        seedRahulDemo(project);
                    }
                });
    }

    private void seedRahulDemo(Project project) {
        employeeRepository.findAll().stream()
                .filter(e -> e.getName() != null && e.getName().toLowerCase().contains("rahul"))
                .findFirst()
                .ifPresent(rahul -> {
                    PerformanceRecord record = new PerformanceRecord();
                    record.setEmployeeId(rahul.getId());
                    record.setProjectId(project.getId());
                    record.setTaskCompletion(58.0);
                    record.setAttendanceScore(71.0);
                    record.setClientRating(2.5);
                    record.setBugCount(120);
                    record.setDeadlineMisses(6);
                    record.setSprintScore(55.0);
                    record.setAggregateScore(52.0);
                    record.setWarningLevel(2);
                    record.setReviewDate(LocalDate.now().minusDays(7));
                    record.setManagerComments("Delivery delays and client escalations on recent sprint.");
                    performanceRecordRepository.save(record);
                    log.info("Seeded Rahul demo performance: 58% completion, 2.5 rating, 120 bugs");
                });
    }

    private void seedVariedSamples(List<Project> projects) {
        List<Employee> employees = employeeRepository.findAll();
        double[][] profiles = {
                {92, 95, 4.5, 8, 0, 88},
                {78, 88, 3.8, 25, 1, 75},
                {65, 82, 3.2, 45, 3, 62},
                {88, 90, 4.2, 15, 1, 85},
                {72, 85, 3.5, 30, 2, 70},
                {55, 75, 2.8, 50, 4, 52},
                {82, 87, 4.0, 20, 1, 80},
                {68, 80, 3.3, 35, 2, 65},
                {90, 92, 4.4, 10, 0, 87},
                {75, 83, 3.7, 28, 1, 73},
                {60, 78, 3.0, 40, 3, 58},
                {85, 89, 4.1, 18, 1, 82},
                {70, 84, 3.4, 32, 2, 68},
                {95, 96, 4.6, 5, 0, 90},
                {58, 76, 2.9, 48, 3, 55},
        };

        int profileIndex = 0;
        for (Employee employee : employees) {
            if (employee.getName() != null && employee.getName().toLowerCase().contains("rahul")) {
                continue;
            }
            if (profileIndex >= profiles.length) break;

            double[] p = profiles[profileIndex];
            Project project = projects.get(profileIndex % projects.size());
            profileIndex++;

            PerformanceRecord record = new PerformanceRecord();
            record.setEmployeeId(employee.getId());
            record.setProjectId(project.getId());
            record.setTaskCompletion(p[0]);
            record.setAttendanceScore(p[1]);
            record.setClientRating(p[2]);
            record.setBugCount((int) p[3]);
            record.setDeadlineMisses((int) p[4]);
            record.setAggregateScore(p[5]);
            record.setSprintScore(p[5] - 5);
            record.setWarningLevel(p[4] >= 3 ? 1 : 0);
            record.setReviewDate(LocalDate.now().minusDays(14));
            performanceRecordRepository.save(record);
        }
    }
}
