package com.optibench.controller;

import com.optibench.config.DataSeeder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/database")
@CrossOrigin(origins = "*")
@Tag(name = "Database", description = "Database management operations")
public class DatabaseController {
    
    private final DataSeeder dataSeeder;

    public DatabaseController(DataSeeder dataSeeder) {
        this.dataSeeder = dataSeeder;
    }

    @PostMapping("/clear")
    @Operation(summary = "Clear all data from database")
    public ResponseEntity<String> clearDatabase() {
        try {
            dataSeeder.clearAllData();
            return ResponseEntity.ok("Database cleared successfully. Please re-import your Excel data.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to clear database: " + e.getMessage());
        }
    }
}
