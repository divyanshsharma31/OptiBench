package com.optibench.config;

import java.io.File;
import java.io.FileInputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.optibench.model.Employee;
import com.optibench.model.EmployeeSkill;
import com.optibench.model.Skill;
import com.optibench.model.enums.EmployeeStatus;
import com.optibench.repository.AssignmentRepository;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.EmployeeSkillRepository;
import com.optibench.repository.SkillRepository;
import com.optibench.repository.WaitlistRepository;

import jakarta.transaction.Transactional;

@Component
@Order(3)
public class EmployeeExcelImporter implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(EmployeeExcelImporter.class);

    private final EmployeeRepository employeeRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final AssignmentRepository assignmentRepository;
    private final WaitlistRepository waitlistRepository;
    private final SkillRepository skillRepository;

    @Value("${seeder.import.enabled:false}")
    private boolean importEnabled;

    @Value("${seeder.import.file:}")
    private String importFile;

    public EmployeeExcelImporter(EmployeeRepository employeeRepository,
                                 EmployeeSkillRepository employeeSkillRepository,
                                 AssignmentRepository assignmentRepository,
                                 WaitlistRepository waitlistRepository,
                                 SkillRepository skillRepository) {
        this.employeeRepository = employeeRepository;
        this.employeeSkillRepository = employeeSkillRepository;
        this.assignmentRepository = assignmentRepository;
        this.waitlistRepository = waitlistRepository;
        this.skillRepository = skillRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (!importEnabled) return;
        if (importFile == null || importFile.isBlank()) {
            log.error("seeder.import.enabled=true but seeder.import.file is not set");
            return;
        }

        File f = new File(importFile);
        if (!f.exists()) {
            log.error("Import file not found: {}", importFile);
            return;
        }

        log.info("Starting employee import from {}", importFile);
        importFromExcel(f);
    }

    @Transactional
    public void importFromExcel(File file) {
        try (FileInputStream fis = new FileInputStream(file); XSSFWorkbook wb = new XSSFWorkbook(fis)) {
            XSSFSheet sheet = wb.getSheetAt(0);
            if (sheet == null) {
                log.error("No sheets found in workbook");
                return;
            }

            assignmentRepository.deleteAll();
            employeeSkillRepository.deleteAll();
            waitlistRepository.deleteAll();
            employeeRepository.deleteAll();

            Row header = sheet.getRow(0);
            if (header == null) {
                log.error("No header row found in sheet");
                return;
            }

            Map<String, Integer> colIndex = buildHeaderIndex(header);
            DateTimeFormatter[] formatters = new DateTimeFormatter[] {
                    DateTimeFormatter.ISO_LOCAL_DATE,
                    DateTimeFormatter.ofPattern("M/d/yyyy"),
                    DateTimeFormatter.ofPattern("d-M-uuuu")
            };

            int importedEmployees = 0;
            int linkedSkills = 0;

            for (int r = 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;

                String email = getString(row, colIndex, "email");
                if (email == null || email.isBlank()) continue;

                Employee employee = new Employee();
                employee.setName(defaultString(getString(row, colIndex, "name")));
                employee.setEmail(email.trim());
                employee.setExperience(parseDouble(getString(row, colIndex, "experience", "experienceyrs")));
                employee.setDesignation(getString(row, colIndex, "designation"));
                employee.setLocation(getString(row, colIndex, "location"));
                employee.setCurrentStatus(parseStatus(getString(row, colIndex, "currentstatus", "status")));
                employee.setAvailableFrom(parseDate(getString(row, colIndex, "availablefrom"), formatters));
                Double ctc = parseDouble(getString(row, colIndex, "ctc", "ctclpa"));
                employee.setCtc(ctc != null ? ctc * 100000 : null);
                employee.setCreatedAt(java.time.LocalDateTime.now());
                employee.setUpdatedAt(java.time.LocalDateTime.now());

                employee = employeeRepository.save(employee);
                importedEmployees++;

                String skillsValue = getString(row, colIndex, "skillsnamelevel", "skills");
                linkedSkills += linkEmployeeSkills(employee, skillsValue);
            }

            log.info("Imported {} employees with {} skill links", importedEmployees, linkedSkills);

        } catch (Exception ex) {
            log.error("Failed to import employees", ex);
        }
    }

    private int linkEmployeeSkills(Employee employee, String skillsValue) {
        if (skillsValue == null || skillsValue.isBlank()) return 0;

        int linked = 0;
        for (String part : skillsValue.split(",")) {
            String trimmed = part.trim();
            if (trimmed.isEmpty()) continue;

            String skillName;
            int level = 5;
            int separator = trimmed.lastIndexOf(':');
            if (separator > 0) {
                skillName = trimmed.substring(0, separator).trim();
                try {
                    level = Integer.parseInt(trimmed.substring(separator + 1).trim());
                } catch (NumberFormatException ignored) {
                }
            } else {
                skillName = trimmed;
            }

            Optional<Skill> skill = skillRepository.findBySkillNameIgnoreCase(skillName);
            if (skill.isEmpty()) {
                log.warn("Skill not found for employee {}: {}", employee.getEmail(), skillName);
                continue;
            }

            EmployeeSkill employeeSkill = new EmployeeSkill();
            employeeSkill.setEmployeeId(employee.getId());
            employeeSkill.setSkillId(skill.get().getId());
            employeeSkill.setProficiencyLevel(Math.max(1, Math.min(level, 10)));
            employeeSkill.setYearsOfExperience(1.0);
            employeeSkill.setLastValidated(LocalDate.now());
            employeeSkillRepository.save(employeeSkill);
            linked++;
        }
        return linked;
    }

    private Map<String, Integer> buildHeaderIndex(Row header) {
        Map<String, Integer> colIndex = new HashMap<>();
        for (Cell cell : header) {
            String normalized = normalizeHeader(cell.getStringCellValue());
            colIndex.put(normalized, cell.getColumnIndex());
        }
        return colIndex;
    }

    private String normalizeHeader(String header) {
        return header.trim().toLowerCase().replaceAll("[^a-z0-9]", "");
    }

    private String getString(Row row, Map<String, Integer> colIndex, String... keys) {
        for (String key : keys) {
            Integer idx = colIndex.get(normalizeHeader(key));
            if (idx == null) continue;
            Cell cell = row.getCell(idx);
            if (cell == null) continue;
            String value = switch (cell.getCellType()) {
                case STRING -> cell.getStringCellValue().trim();
                case NUMERIC -> String.valueOf(cell.getNumericCellValue());
                case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
                default -> null;
            };
            if (value != null && !value.isBlank()) return value;
        }
        return null;
    }

    private String defaultString(String value) {
        return value != null ? value : "";
    }

    private Double parseDouble(String s) {
        if (s == null || s.isBlank()) return null;
        try { return Double.valueOf(s); } catch (Exception ex) { return null; }
    }

    private EmployeeStatus parseStatus(String s) {
        if (s == null) return EmployeeStatus.BENCH;
        try {
            String value = s.trim().toUpperCase().replace(' ', '_');
            return EmployeeStatus.valueOf(value);
        } catch (Exception ex) {
            return EmployeeStatus.BENCH;
        }
    }

    private LocalDate parseDate(String s, DateTimeFormatter[] formatters) {
        if (s == null || s.isBlank()) return null;
        try { return LocalDate.parse(s); } catch (Exception ignored) {}
        for (DateTimeFormatter formatter : formatters) {
            try { return LocalDate.parse(s, formatter); } catch (Exception ignored) {}
        }
        try {
            double days = Double.parseDouble(s);
            return LocalDate.of(1899, 12, 30).plusDays((long) days);
        } catch (Exception ignored) {}
        return null;
    }
}
