package com.optibench.config;

import com.optibench.service.PerformanceExcelImportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(4)
public class PerformanceExcelDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PerformanceExcelDataSeeder.class);

    private final PerformanceExcelImportService importService;

    @Value("${seeder.performance.import.enabled:false}")
    private boolean importEnabled;

    @Value("${seeder.performance.import.file:}")
    private String importFile;

    public PerformanceExcelDataSeeder(PerformanceExcelImportService importService) {
        this.importService = importService;
    }

    @Override
    public void run(String... args) {
        if (!importEnabled) {
            log.info("Performance Excel import disabled");
            return;
        }

        if (importFile == null || importFile.isBlank()) {
            log.error("seeder.performance.import.enabled=true but seeder.performance.import.file is not set");
            return;
        }

        try {
            importService.importPerformanceFromExcel(importFile);
            log.info("Performance import completed from {}", importFile);
        } catch (Exception ex) {
            log.error("Failed to import performance data from Excel", ex);
        }
    }
}
