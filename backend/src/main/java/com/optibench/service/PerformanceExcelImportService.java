package com.optibench.service;

import com.optibench.model.Employee;
import com.optibench.model.PerformanceRecord;
import com.optibench.model.Project;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.PerformanceRecordRepository;
import com.optibench.repository.ProjectRepository;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.FileInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PerformanceExcelImportService {

    private static final Logger log = LoggerFactory.getLogger(PerformanceExcelImportService.class);
    private final PerformanceRecordRepository performanceRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public PerformanceExcelImportService(PerformanceRecordRepository performanceRecordRepository,
                                         EmployeeRepository employeeRepository,
                                         ProjectRepository projectRepository) {
        this.performanceRecordRepository = performanceRecordRepository;
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
    }

    @Transactional
    public void importPerformanceFromExcel(String filePath) throws IOException {
        log.info("Starting performance Excel import from: {}", filePath);

        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {

            Sheet sheet = workbook.getSheetAt(0);
            if (sheet == null) {
                throw new IOException("Excel workbook does not contain any sheet");
            }

            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                throw new IOException("Excel sheet does not contain a header row");
            }

            Map<String, Integer> headerIndex = buildHeaderIndex(headerRow);
            int imported = 0;

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                String employeeName = getCellValueAsString(getCell(row, headerIndex, "employeename"));
                if (employeeName == null || employeeName.isBlank()) continue;

                Employee employee = employeeRepository.findAll().stream()
                        .filter(e -> e.getName() != null && e.getName().equalsIgnoreCase(employeeName.trim()))
                        .findFirst().orElse(null);
                if (employee == null) {
                    log.warn("Employee not found: {}", employeeName);
                    continue;
                }

                Project project = projectRepository.findAll().stream().findFirst().orElse(null);
                if (project == null) {
                    log.warn("No project found for performance record");
                    continue;
                }

                PerformanceRecord record = new PerformanceRecord();
                record.setId(UUID.randomUUID());
                record.setEmployeeId(employee.getId());
                record.setProjectId(project.getId());
                record.setSprintScore(getCellValueAsDouble(getCell(row, headerIndex, "sprintscore")));
                record.setTaskCompletion(getCellValueAsDouble(getCell(row, headerIndex, "taskcompletion")));
                record.setAttendanceScore(getCellValueAsDouble(getCell(row, headerIndex, "attendancescore")));
                record.setClientRating(getCellValueAsDouble(getCell(row, headerIndex, "clientrating")));
                record.setBugCount(getCellValueAsInteger(getCell(row, headerIndex, "bugcount")));
                record.setDeadlineMisses(getCellValueAsInteger(getCell(row, headerIndex, "deadlinemisses")));
                record.setWarningLevel(getCellValueAsInteger(getCell(row, headerIndex, "warninglevel")));
                record.setManagerComments(getCellValueAsString(getCell(row, headerIndex, "managercomments")));
                record.setReviewDate(getCellValueAsLocalDate(getCell(row, headerIndex, "reviewdate")));
                
                // Calculate aggregate score
                double aggregate = calculateAggregateScore(record);
                record.setAggregateScore(aggregate);

                performanceRecordRepository.save(record);
                imported++;
            }

            log.info("Performance import completed: {} records imported", imported);
        }
    }

    private double calculateAggregateScore(PerformanceRecord record) {
        double sprint = record.getSprintScore() != null ? record.getSprintScore() : 0;
        double task = record.getTaskCompletion() != null ? record.getTaskCompletion() : 0;
        double attendance = record.getAttendanceScore() != null ? record.getAttendanceScore() : 0;
        double client = record.getClientRating() != null ? record.getClientRating() * 20 : 0; // Scale 5-star to 100
        
        return (sprint * 0.3 + task * 0.3 + attendance * 0.2 + client * 0.2);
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

    private Double getCellValueAsDouble(Cell cell) {
        if (cell == null) return null;
        if (cell.getCellType() == CellType.NUMERIC) {
            return cell.getNumericCellValue();
        }
        String value = getCellValueAsString(cell);
        if (value == null || value.isBlank()) return null;
        try {
            return Double.parseDouble(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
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

    private LocalDate getCellValueAsLocalDate(Cell cell) {
        if (cell == null) return LocalDate.now();
        if (cell.getCellType() == CellType.NUMERIC) {
            return LocalDate.now(); // Simplified for now
        }
        String value = getCellValueAsString(cell);
        if (value == null || value.isBlank()) return LocalDate.now();
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception e) {
            return LocalDate.now();
        }
    }
}
