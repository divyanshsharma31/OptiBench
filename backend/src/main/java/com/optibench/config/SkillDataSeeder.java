package com.optibench.config;

import com.optibench.service.SkillExcelImportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(1)
public class SkillDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SkillDataSeeder.class);

    private final SkillExcelImportService importService;

    @Value("${seeder.skill.import.enabled:false}")
    private boolean importEnabled;

    @Value("${seeder.skill.import.file:}")
    private String importFile;

    public SkillDataSeeder(SkillExcelImportService importService) {
        this.importService = importService;
    }

    @Override
    public void run(String... args) {
        if (!importEnabled) {
            log.info("Skill Excel import disabled");
            return;
        }

        if (importFile == null || importFile.isBlank()) {
            log.error("seeder.skill.import.enabled=true but seeder.skill.import.file is not set");
            return;
        }

        try {
            importService.importSkillsFromExcel(importFile);
            log.info("Skill import completed from {}", importFile);
        } catch (Exception ex) {
            log.error("Failed to import skill data from Excel", ex);
        }
    }
}
