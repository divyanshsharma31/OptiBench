package com.optibench;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EntityScan("com.optibench.model")
@EnableJpaRepositories("com.optibench.repository")
public class OptiBenchApplication {
    public static void main(String[] args) {
        SpringApplication.run(OptiBenchApplication.class, args);
    }
}
