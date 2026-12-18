package com.optibench.config;

import com.optibench.model.*;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.model.enums.Priority;
import com.optibench.model.enums.ProjectStatus;
import com.optibench.model.enums.SkillCategory;
import com.optibench.model.enums.UserRole;
import com.optibench.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.UUID;

@Component
@Order(99)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final SkillRepository skillRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final ProjectRequirementRepository projectRequirementRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${seeder.builtin.enabled:false}")
    private boolean builtinEnabled;

    @Value("${bootstrap.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${bootstrap.hr.password:Hr@12345}")
    private String hrPassword;

    @Value("${bootstrap.rm.password:Rm@12345}")
    private String rmPassword;

    public DataSeeder(SkillRepository skillRepository, EmployeeRepository employeeRepository,
                      ProjectRepository projectRepository, EmployeeSkillRepository employeeSkillRepository,
                      ProjectRequirementRepository projectRequirementRepository,
                      UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.skillRepository = skillRepository;
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
        this.employeeSkillRepository = employeeSkillRepository;
        this.projectRequirementRepository = projectRequirementRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();

        if (!builtinEnabled) {
            log.info("Built-in demo seeder disabled — using database / Excel import data.");
            return;
        }

        log.info("Built-in demo seeder enabled — clearing and re-seeding demo data...");
        employeeSkillRepository.deleteAll();
        projectRequirementRepository.deleteAll();
        employeeRepository.deleteAll();
        projectRepository.deleteAll();
        skillRepository.deleteAll();

        seedSkills();
        seedEmployees();
        seedProjects();
        log.info("Demo data seeding completed.");
    }

    private void seedUsers() {
        log.info("Checking default user accounts...");
        
        if (!userRepository.existsByEmail("admin@company.com")) {
            User admin = new User();
            admin.setEmail("admin@company.com");
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(UserRole.ADMIN);
            admin.setMustChangePassword(false);
            admin.setEnabled(true);
            userRepository.save(admin);
            log.info("Seeded admin account");
        }
        
        if (!userRepository.existsByEmail("hr@company.com")) {
            User hr = new User();
            hr.setEmail("hr@company.com");
            hr.setPassword(passwordEncoder.encode(hrPassword));
            hr.setRole(UserRole.HR_MANAGER);
            hr.setMustChangePassword(false);
            hr.setEnabled(true);
            userRepository.save(hr);
            log.info("Seeded hr account");
        }
        
        if (!userRepository.existsByEmail("rm@company.com")) {
            User rm = new User();
            rm.setEmail("rm@company.com");
            rm.setPassword(passwordEncoder.encode(rmPassword));
            rm.setRole(UserRole.RESOURCE_MANAGER);
            rm.setMustChangePassword(false);
            rm.setEnabled(true);
            userRepository.save(rm);
            log.info("Seeded rm account");
        }
    }

    public void clearAllData() {
        log.info("Clearing all existing data from database...");
        employeeSkillRepository.deleteAll();
        projectRequirementRepository.deleteAll();
        employeeRepository.deleteAll();
        projectRepository.deleteAll();
        skillRepository.deleteAll();
        log.info("All data cleared successfully.");
    }

    private void seedSkills() {
        String[] skillNames = {
            "Java", "Python", "JavaScript", "React", "Angular", "Spring Boot",
            "Node.js", "AWS", "Azure", "Docker", "Kubernetes", "PostgreSQL",
            "MongoDB", "Redis", "Git", "Jenkins", "Microservices", "REST API",
            "GraphQL", "TypeScript", "Vue.js", "Next.js", "NestJS", "Hibernate",
            "JPA", "Maven", "Gradle", "Linux", "Agile", "Scrum"
        };

        SkillCategory[] categories = {
            SkillCategory.BACKEND, SkillCategory.BACKEND, SkillCategory.FRONTEND,
            SkillCategory.FRONTEND, SkillCategory.FRONTEND, SkillCategory.BACKEND,
            SkillCategory.BACKEND, SkillCategory.CLOUD, SkillCategory.CLOUD,
            SkillCategory.DEVOPS, SkillCategory.DEVOPS, SkillCategory.DATABASE,
            SkillCategory.DATABASE, SkillCategory.DATABASE, SkillCategory.OTHER,
            SkillCategory.DEVOPS, SkillCategory.BACKEND, SkillCategory.BACKEND,
            SkillCategory.BACKEND, SkillCategory.FRONTEND, SkillCategory.FRONTEND,
            SkillCategory.FRONTEND, SkillCategory.BACKEND, SkillCategory.BACKEND,
            SkillCategory.DATABASE, SkillCategory.OTHER, SkillCategory.OTHER,
            SkillCategory.OTHER, SkillCategory.SOFT_SKILLS, SkillCategory.SOFT_SKILLS
        };

        for (int i = 0; i < skillNames.length; i++) {
            skillRepository.save(new Skill(null, skillNames[i], categories[i], 14, LocalDate.now()));
        }
        log.info("Seeded {} demo skills", skillNames.length);
    }

    private void seedEmployees() {
        String[] names = {
            "Rahul Sharma", "Priya Patel", "Amit Kumar", "Sneha Reddy", "Vikram Singh",
            "Anjali Gupta", "Rajesh Verma", "Kavita Nair", "Suresh Iyer", "Meera Joshi",
            "Arjun Rao", "Divya Krishnan", "Manoj Desai", "Lakshmi Prasad", "Nitin Mehta"
        };

        String[] emails = {
            "rahul.sharma@company.com", "priya.patel@company.com", "amit.kumar@company.com",
            "sneha.reddy@company.com", "vikram.singh@company.com", "anjali.gupta@company.com",
            "rajesh.verma@company.com", "kavita.nair@company.com", "suresh.iyer@company.com",
            "meera.joshi@company.com", "arjun.rao@company.com", "divya.krishnan@company.com",
            "manoj.desai@company.com", "lakshmi.prasad@company.com", "nitin.mehta@company.com"
        };

        String[] designations = {
            "Senior Software Engineer", "Full Stack Developer", "Backend Developer",
            "Frontend Developer", "DevOps Engineer", "Software Architect",
            "Technical Lead", "Data Engineer", "Cloud Engineer", "QA Engineer",
            "Mobile Developer", "UI/UX Designer", "Business Analyst", "Project Manager", "Scrum Master"
        };

        for (int i = 0; i < names.length; i++) {
            LocalDate availableFrom = i % 3 == 0 ? LocalDate.now() : null;
            Employee employee = employeeRepository.save(new Employee(
                    null, names[i], emails[i], 2.0 + (i % 8), designations[i], "Bangalore",
                    i % 3 == 0 ? EmployeeStatus.BENCH : EmployeeStatus.ALLOCATED,
                    availableFrom,
                    800000.0 + (i * 50000), null, null, java.time.LocalDateTime.now(), java.time.LocalDateTime.now()
            ));
            addSkillsToEmployee(employee.getId(), i);
        }
        log.info("Seeded {} demo employees", names.length);
    }

    private void addSkillsToEmployee(UUID employeeId, int index) {
        java.util.List<Skill> allSkills = skillRepository.findAll();
        int skillCount = 3 + (index % 3);
        for (int i = 0; i < skillCount; i++) {
            Skill skill = allSkills.get((index + i) % allSkills.size());
            employeeSkillRepository.save(new EmployeeSkill(
                    null, employeeId, skill.getId(), 5 + (i % 5), 1.0 + (i % 4),
                    LocalDate.now().minusMonths(i), null, LocalDate.now(), LocalDate.now()
            ));
        }
    }

    private void seedProjects() {
        String[] projectNames = {
            "E-Commerce Platform", "Banking Application", "Healthcare Portal",
            "Education Management System", "Logistics Tracking", "Social Media App",
            "CRM System", "HR Management System", "Inventory Management", "Payment Gateway"
        };

        String[] clients = {
            "Amazon", "HDFC Bank", "Apollo Hospitals", "Byju's", "Delhivery",
            "Meta", "Salesforce", "Infosys", "Walmart", "Razorpay"
        };

        for (int i = 0; i < projectNames.length; i++) {
            Project project = projectRepository.save(new Project(
                    null, projectNames[i], clients[i], LocalDate.now(), LocalDate.now().plusMonths(6),
                    i % 3 == 0 ? Priority.HIGH : (i % 2 == 0 ? Priority.MEDIUM : Priority.LOW),
                    i < 5 ? ProjectStatus.OPEN : ProjectStatus.IN_PROGRESS,
                    5 + (i % 5), "Demo project for " + clients[i], LocalDate.now(), LocalDate.now()
            ));
            addRequirementsToProject(project.getId(), i);
        }
        log.info("Seeded {} demo projects", projectNames.length);
    }

    private void addRequirementsToProject(UUID projectId, int index) {
        java.util.List<Skill> allSkills = skillRepository.findAll();
        int reqCount = 2 + (index % 3);
        for (int i = 0; i < reqCount; i++) {
            Skill skill = allSkills.get((index * 2 + i) % allSkills.size());
            projectRequirementRepository.save(new ProjectRequirement(
                    null, projectId, skill.getId(), 6 + (i % 3), i == 0, 1 + (i % 2), LocalDate.now()
            ));
        }
    }
}
