package com.optibench.service;

import java.io.FileInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.optibench.model.Project;
import com.optibench.model.ProjectRequirement;
import com.optibench.model.Skill;
import com.optibench.model.enums.Priority;
import com.optibench.model.enums.ProjectStatus;
import com.optibench.repository.ProjectRepository;
import com.optibench.repository.ProjectRequirementRepository;
import com.optibench.repository.SkillRepository;

@Service
public class ProjectExcelImportService {

    private static final Logger log = LoggerFactory.getLogger(ProjectExcelImportService.class);
    private final ProjectRepository projectRepository;
    private final ProjectRequirementRepository projectRequirementRepository;
    private final SkillRepository skillRepository;

    public ProjectExcelImportService(ProjectRepository projectRepository,
                                     ProjectRequirementRepository projectRequirementRepository,
                                     SkillRepository skillRepository) {
        this.projectRepository = projectRepository;
        this.projectRequirementRepository = projectRequirementRepository;
        this.skillRepository = skillRepository;
    }

    @Transactional
    public void importProjectsFromExcel(String filePath) throws IOException {
        log.info("Starting project Excel import from: {}", filePath);

        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {

            Sheet projectsSheet = workbook.getSheet("Projects");
            if (projectsSheet == null) {
                projectsSheet = workbook.getSheetAt(0);
            }
            if (projectsSheet == null) {
                throw new IOException("Excel workbook does not contain a Projects sheet");
            }

            Row headerRow = projectsSheet.getRow(0);
            if (headerRow == null) {
                throw new IOException("Projects sheet does not contain a header row");
            }

            Map<String, Integer> headerIndex = buildHeaderIndex(headerRow);

            projectRequirementRepository.deleteAll();
            projectRepository.deleteAll();

            Map<String, UUID> projectIdMap = new HashMap<>();
            List<Project> projects = new ArrayList<>();

            for (int i = 1; i <= projectsSheet.getLastRowNum(); i++) {
                Row row = projectsSheet.getRow(i);
                if (row == null) continue;

                String excelProjectId = getCellValueAsString(getCell(row, headerIndex, "projectid"));
                Project project = mapRowToProject(row, headerIndex);
                if (project == null) continue;

                project = projectRepository.save(project);
                projects.add(project);

                if (excelProjectId != null && !excelProjectId.isBlank()) {
                    projectIdMap.put(excelProjectId.trim(), project.getId());
                }
                String projectName = project.getName();
                if (projectName != null) {
                    projectIdMap.putIfAbsent(projectName.trim(), project.getId());
                }
            }

            log.info("Imported {} projects from Excel", projects.size());

            int requirementsImported = importProjectRequirements(workbook, projectIdMap);
            log.info("Imported {} project skill requirements", requirementsImported);
        }
    }

    private int importProjectRequirements(Workbook workbook, Map<String, UUID> projectIdMap) {
        Sheet reqSheet = workbook.getSheet("ProjectRequirements");
        if (reqSheet == null) {
            log.warn("No ProjectRequirements sheet found — projects will have no skill requirements");
            return 0;
        }

        Row headerRow = reqSheet.getRow(0);
        if (headerRow == null) return 0;

        Map<String, Integer> headerIndex = buildHeaderIndex(headerRow);
        int imported = 0;

        for (int i = 1; i <= reqSheet.getLastRowNum(); i++) {
            Row row = reqSheet.getRow(i);
            if (row == null) continue;

            String excelProjectId = getCellValueAsString(getCell(row, headerIndex, "projectid"));
            String skillName = getCellValueAsString(getCell(row, headerIndex, "skillname"));
            if (excelProjectId == null || skillName == null || skillName.isBlank()) continue;

            UUID projectUuid = projectIdMap.get(excelProjectId.trim());
            if (projectUuid == null) {
                log.warn("Project not found for requirement: {}", excelProjectId);
                continue;
            }

            Skill skill = skillRepository.findBySkillNameIgnoreCase(skillName.trim()).orElse(null);
            if (skill == null) {
                log.warn("Skill not found for project requirement: {} -> {}", excelProjectId, skillName);
                continue;
            }

            Integer requiredLevel = getCellValueAsInteger(getCell(row, headerIndex, "requiredlevel"));
            if (requiredLevel == null || requiredLevel < 1) requiredLevel = 5;

            String mandatoryValue = getCellValueAsString(getCell(row, headerIndex, "ismandatory"));
            boolean isMandatory = mandatoryValue == null
                    || mandatoryValue.equalsIgnoreCase("yes")
                    || mandatoryValue.equalsIgnoreCase("true")
                    || mandatoryValue.equals("1");

            ProjectRequirement requirement = new ProjectRequirement(
                    null,
                    projectUuid,
                    skill.getId(),
                    requiredLevel,
                    isMandatory,
                    1,
                    LocalDate.now()
            );
            projectRequirementRepository.save(requirement);
            imported++;
        }

        return imported;
    }

    private Map<String, Integer> buildHeaderIndex(Row headerRow) {
        Map<String, Integer> headerIndex = new HashMap<>();
        for (Cell cell : headerRow) {
            String header = getCellValueAsString(cell);
            if (header == null) continue;
            headerIndex.put(normalizeHeader(header), cell.getColumnIndex());
        }
        return headerIndex;
    }

    private Project mapRowToProject(Row row, Map<String, Integer> headerIndex) {
        String projectName = getCellValueAsString(getCell(row, headerIndex, "projectname"));
        if (projectName == null || projectName.isBlank()) {
            return null;
        }

        String client = getCellValueAsString(getCell(row, headerIndex, "client"));
        LocalDate startDate = getCellValueAsDate(getCell(row, headerIndex, "startdate"));
        LocalDate endDate = getCellValueAsDate(getCell(row, headerIndex, "enddate"));
        Priority priority = parsePriority(getCellValueAsString(getCell(row, headerIndex, "priority")));
        ProjectStatus status = parseProjectStatus(getCellValueAsString(getCell(row, headerIndex, "status")));
        Integer budgetedHeadcount = getCellValueAsInteger(getCell(row, headerIndex, "budgetedheadcount"));
        Integer durationMonths = getCellValueAsInteger(getCell(row, headerIndex, "durationmonths"));

        String description = "Imported from Excel";
        if (durationMonths != null) {
            description = "Imported from Excel (Duration: " + durationMonths + " months)";
        }

        return new Project(
                null,
                projectName.trim(),
                client,
                startDate,
                endDate,
                priority,
                status,
                budgetedHeadcount != null ? budgetedHeadcount : 0,
                description,
                LocalDate.now(),
                LocalDate.now()
        );
    }

    private Cell getCell(Row row, Map<String, Integer> headerIndex, String key) {
        Integer index = headerIndex.get(normalizeHeader(key));
        if (index == null || index < 0) return null;
        return row.getCell(index);
    }

    private String normalizeHeader(String header) {
        return header.trim().toLowerCase().replaceAll("[^a-z0-9]", "");
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null) return null;
        if (cell.getCellType() == CellType.STRING) {
            return cell.getStringCellValue().trim();
        }
        if (cell.getCellType() == CellType.NUMERIC) {
            if (DateUtil.isCellDateFormatted(cell)) {
                return cell.getLocalDateTimeCellValue().toLocalDate().toString();
            }
            double numeric = cell.getNumericCellValue();
            if (numeric == Math.floor(numeric)) {
                return String.valueOf((long) numeric);
            }
            return String.valueOf(numeric);
        }
        if (cell.getCellType() == CellType.BOOLEAN) {
            return String.valueOf(cell.getBooleanCellValue());
        }
        return null;
    }

    private LocalDate getCellValueAsDate(Cell cell) {
        if (cell == null) return null;
        try {
            if (cell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) {
                return cell.getLocalDateTimeCellValue().toLocalDate();
            }
            String value = getCellValueAsString(cell);
            if (value == null || value.isBlank()) return null;
            return LocalDate.parse(value, DateTimeFormatter.ISO_LOCAL_DATE);
        } catch (Exception ex) {
            try {
                return LocalDate.parse(getCellValueAsString(cell), DateTimeFormatter.ofPattern("M/d/yyyy"));
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    private Integer getCellValueAsInteger(Cell cell) {
        if (cell == null) return null;
        if (cell.getCellType() == CellType.NUMERIC) {
            return (int) cell.getNumericCellValue();
        }
        String value = getCellValueAsString(cell);
        if (value == null || value.isBlank()) return null;
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException e) {
            try {
                return (int) Double.parseDouble(value.trim());
            } catch (Exception ex) {
                return null;
            }
        }
    }

    private Priority parsePriority(String value) {
        if (value == null) return Priority.MEDIUM;
        switch (value.trim().toLowerCase()) {
            case "high": return Priority.HIGH;
            case "low": return Priority.LOW;
            default: return Priority.MEDIUM;
        }
    }

    private ProjectStatus parseProjectStatus(String value) {
        if (value == null) return ProjectStatus.OPEN;
        switch (value.trim().toLowerCase()) {
            case "draft": return ProjectStatus.DRAFT;
            case "open": return ProjectStatus.OPEN;
            case "in-progress":
            case "in progress":
            case "in_progress": return ProjectStatus.IN_PROGRESS;
            case "completed": return ProjectStatus.COMPLETED;
            case "on-hold":
            case "on hold":
            case "on_hold": return ProjectStatus.ON_HOLD;
            default: return ProjectStatus.OPEN;
        }
    }
}
