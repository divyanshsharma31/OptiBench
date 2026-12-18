package com.optibench.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import com.optibench.service.ProjectExcelImportService;

@Component
@Order(2)
public class ProjectDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ProjectDataSeeder.class);

    private final ProjectExcelImportService importService;

    @Value("${seeder.project.import.enabled:false}")
    private boolean importEnabled;

    @Value("${seeder.project.import.file:}")
    private String importFile;

    public ProjectDataSeeder(ProjectExcelImportService importService) {
        this.importService = importService;
    }

    @Override
    public void run(String... args) {
        if (!importEnabled) {
            log.info("Project Excel import disabled");
            return;
        }

        if (importFile == null || importFile.isBlank()) {
            log.error("seeder.project.import.enabled=true but seeder.project.import.file is not set");
            return;
        }

        try {
            importService.importProjectsFromExcel(importFile);
            log.info("Project import completed from {}", importFile);
        } catch (Exception ex) {
            log.error("Failed to import project data from Excel", ex);
        }
    }
}
