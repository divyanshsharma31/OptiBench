package com.optibench.service;

import com.optibench.model.Skill;
import com.optibench.model.enums.SkillCategory;
import com.optibench.repository.SkillRepository;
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
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class SkillExcelImportService {

    private static final Logger log = LoggerFactory.getLogger(SkillExcelImportService.class);
    private final SkillRepository skillRepository;

    public SkillExcelImportService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    @Transactional
    public void importSkillsFromExcel(String filePath) throws IOException {
        log.info("Starting skill Excel import from: {}", filePath);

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
            int created = 0;
            int updated = 0;

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                String skillName = getCellValueAsString(getCell(row, headerIndex, "skillname"));
                if (skillName == null || skillName.isBlank()) continue;

                SkillCategory category = parseCategory(getCellValueAsString(getCell(row, headerIndex, "category")));
                Integer avgTrainingDays = getCellValueAsInteger(getCell(row, headerIndex, "avgtrainingdays"));

                Optional<Skill> existing = skillRepository.findBySkillNameIgnoreCase(skillName.trim());
                if (existing.isPresent()) {
                    Skill skill = existing.get();
                    skill.setCategory(category);
                    skill.setAvgTrainingDays(avgTrainingDays != null ? avgTrainingDays : skill.getAvgTrainingDays());
                    skillRepository.save(skill);
                    updated++;
                } else {
                    Skill skill = new Skill();
                    skill.setSkillName(skillName.trim());
                    skill.setCategory(category);
                    skill.setAvgTrainingDays(avgTrainingDays != null ? avgTrainingDays : 14);
                    skillRepository.save(skill);
                    created++;
                }
            }

            log.info("Skill import completed: {} created, {} updated", created, updated);
        }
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

    private SkillCategory parseCategory(String value) {
        if (value == null || value.isBlank()) return SkillCategory.OTHER;
        switch (value.trim().toLowerCase()) {
            case "frontend": return SkillCategory.FRONTEND;
            case "backend": return SkillCategory.BACKEND;
            case "cloud": return SkillCategory.CLOUD;
            case "data":
            case "database": return SkillCategory.DATABASE;
            case "devops": return SkillCategory.DEVOPS;
            case "soft":
            case "soft skills":
            case "soft_skills": return SkillCategory.SOFT_SKILLS;
            default: return SkillCategory.OTHER;
        }
    }
}
