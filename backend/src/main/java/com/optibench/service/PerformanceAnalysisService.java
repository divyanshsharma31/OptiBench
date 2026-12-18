package com.optibench.service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.optibench.dto.PerformanceAnalysisDTO;
import com.optibench.dto.PerformanceMetricsDTO;
import com.optibench.model.Employee;
import com.optibench.model.PerformanceRecord;
import com.optibench.repository.EmployeeRepository;
import com.optibench.repository.PerformanceRecordRepository;

@Service
public class PerformanceAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(PerformanceAnalysisService.class);

    private final PerformanceRecordRepository performanceRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final GeminiAnalysisService geminiAnalysisService;
    private final ObjectMapper objectMapper;

    public PerformanceAnalysisService(PerformanceRecordRepository performanceRecordRepository,
                                      EmployeeRepository employeeRepository,
                                      GeminiAnalysisService geminiAnalysisService,
                                      ObjectMapper objectMapper) {
        this.performanceRecordRepository = performanceRecordRepository;
        this.employeeRepository = employeeRepository;
        this.geminiAnalysisService = geminiAnalysisService;
        this.objectMapper = objectMapper;
    }

    public PerformanceAnalysisDTO analyzeEmployee(UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        List<PerformanceRecord> records = performanceRecordRepository
                .findByEmployeeIdOrderByReviewDateDescCreatedAtDesc(employeeId);

        if (records.isEmpty()) {
            throw new RuntimeException("No performance records found for this employee");
        }

        PerformanceMetricsDTO metrics = aggregateMetrics(records);

        if (geminiAnalysisService.isConfigured()) {
            return analyzeWithGemini(employee, metrics);
        }
        return analyzeLocally(employee, metrics);
    }

    public PerformanceAnalysisDTO analyzeMetrics(UUID employeeId, PerformanceMetricsDTO metrics) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (geminiAnalysisService.isConfigured()) {
            return analyzeWithGemini(employee, metrics);
        }
        return analyzeLocally(employee, metrics);
    }

    private PerformanceMetricsDTO aggregateMetrics(List<PerformanceRecord> records) {
        PerformanceRecord latest = records.get(0);

        double avgCompletion = average(records, PerformanceRecord::getTaskCompletion);
        double avgAttendance = average(records, PerformanceRecord::getAttendanceScore);
        double avgRating = average(records, PerformanceRecord::getClientRating);
        double avgSprint = average(records, PerformanceRecord::getSprintScore);
        double avgAggregate = average(records, PerformanceRecord::getAggregateScore);

        int totalBugs = records.stream()
                .mapToInt(r -> r.getBugCount() != null ? r.getBugCount() : 0)
                .sum();
        int totalMisses = records.stream()
                .mapToInt(r -> r.getDeadlineMisses() != null ? r.getDeadlineMisses() : 0)
                .sum();

        int latestBugs = latest.getBugCount() != null ? latest.getBugCount() : 0;
        int latestMisses = latest.getDeadlineMisses() != null ? latest.getDeadlineMisses() : 0;

        return new PerformanceMetricsDTO(
                avgCompletion > 0 ? avgCompletion : (latest.getTaskCompletion() != null ? latest.getTaskCompletion() : 0.0),
                avgAttendance > 0 ? avgAttendance : (latest.getAttendanceScore() != null ? latest.getAttendanceScore() : 0.0),
                avgRating > 0 ? avgRating : (latest.getClientRating() != null ? latest.getClientRating() : 0.0),
                totalBugs > 0 ? totalBugs : latestBugs,
                totalMisses > 0 ? totalMisses : latestMisses,
                avgSprint > 0 ? avgSprint : (latest.getSprintScore() != null ? latest.getSprintScore() : 0.0),
                avgAggregate > 0 ? avgAggregate : (latest.getAggregateScore() != null ? latest.getAggregateScore() : 0.0)
        );
    }

    private double average(List<PerformanceRecord> records, java.util.function.Function<PerformanceRecord, Double> getter) {
        return records.stream()
                .map(getter)
                .filter(v -> v != null && v > 0)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0);
    }

    private PerformanceAnalysisDTO analyzeWithGemini(Employee employee, PerformanceMetricsDTO metrics) {
        String prompt = buildPrompt(employee.getName(), metrics);

        try {
            String jsonResponse = geminiAnalysisService.analyzePerformance(employee.getName(), prompt);
            JsonNode node = objectMapper.readTree(jsonResponse);
            PerformanceAnalysisDTO result = new PerformanceAnalysisDTO();
            result.setEmployeeId(employee.getId());
            result.setEmployeeName(employee.getName());
            result.setRecommendedAction(node.path("recommendedAction").asText("KEEP"));
            result.setSummary(node.path("summary").asText());
            result.setExplanation(node.path("explanation").asText());
            result.setRiskFactors(readStringList(node.path("riskFactors")));
            result.setStrengths(readStringList(node.path("strengths")));
            result.setMetrics(metrics);
            result.setAnalysisSource("GEMINI");
            result.setConfidenceScore(node.path("confidenceScore").asDouble(0.85));
            return result;
        } catch (com.optibench.exception.GeminiApiException ex) {
            log.warn("Gemini analysis failed with status {}. Falling back to local analysis.", ex.getStatusCode());
            return analyzeLocally(employee, metrics);
        } catch (Exception ex) {
            log.warn("Gemini response parse failed. Falling back to local analysis.", ex);
            return analyzeLocally(employee, metrics);
        }
    }

    private PerformanceAnalysisDTO analyzeLocally(Employee employee, PerformanceMetricsDTO metrics) {
        double completion = safe(metrics.getTaskCompletion());
        double attendance = safe(metrics.getAttendanceScore());
        double rating = safe(metrics.getClientRating());
        int bugs = metrics.getBugCount() != null ? metrics.getBugCount() : 0;
        int misses = metrics.getDeadlineMisses() != null ? metrics.getDeadlineMisses() : 0;

        double qualityScore = Math.max(0, 100 - (bugs * 0.5) - (misses * 5));
        double overall = (completion * 0.25) + (attendance * 0.15) + (rating * 20 * 0.25)
                + (qualityScore * 0.35);

        List<String> risks = new ArrayList<>();
        List<String> strengths = new ArrayList<>();

        if (completion < 70) risks.add("Project completion at " + formatPct(completion) + " is below target");
        else strengths.add("Solid project completion at " + formatPct(completion));

        if (attendance < 80) risks.add("Attendance at " + formatPct(attendance) + " raises reliability concerns");
        else strengths.add("Good attendance record at " + formatPct(attendance));

        if (rating < 3.5) risks.add("Client rating of " + formatRating(rating) + "/5 indicates dissatisfaction");
        else strengths.add("Positive client feedback at " + formatRating(rating) + "/5");

        if (bugs > 50) risks.add(bugs + " bugs suggest quality or testing gaps");
        if (misses >= 4) risks.add(misses + " missed deadlines impact delivery trust");

        ActionRule actionRule = resolveAction(new PerformanceScore(overall, completion, attendance, rating, bugs, misses));

        PerformanceAnalysisDTO result = new PerformanceAnalysisDTO();
        result.setEmployeeId(employee.getId());
        result.setEmployeeName(employee.getName());
        result.setRecommendedAction(actionRule.action());
        result.setSummary(actionRule.summary());
        result.setExplanation(buildExplanation(employee.getName(), metrics, risks, strengths, actionRule.explanation()));
        result.setRiskFactors(risks);
        result.setStrengths(strengths);
        result.setMetrics(metrics);
        result.setAnalysisSource("RULE-BASED");
        result.setConfidenceScore(Math.min(0.95, overall / 100.0));
        return result;
    }

    private ActionRule resolveAction(PerformanceScore score) {
        return ACTION_RULES.stream()
                .filter(rule -> rule.predicate().test(score))
                .findFirst()
                .orElse(ACTION_RULES.get(ACTION_RULES.size() - 1));
    }

    private static final List<ActionRule> ACTION_RULES = List.of(
            new ActionRule(
                    "REPLACE",
                    "Performance is critically below expectations across multiple dimensions.",
                    "HR should initiate replacement discussions. The combination of low client satisfaction, quality issues, and delivery gaps suggests the employee is not a fit for the current role. Document performance history and follow company offboarding policy.",
                    score -> score.overall() < 45 || (score.rating() < 2.5 && score.bugs() > 80)
            ),
            new ActionRule(
                    "PIP",
                    "Employee needs a formal Performance Improvement Plan with clear milestones.",
                    "Place the employee on a 30–60 day PIP with measurable targets for completion rate, bug reduction, and on-time delivery. Schedule weekly check-ins with HR and the project manager.",
                    score -> score.overall() < 58 || score.misses() >= 5 || (score.rating() < 3 && score.bugs() > 60)
            ),
            new ActionRule(
                    "WARNING",
                    "Issue a formal warning and set a short improvement timeline.",
                    "HR should issue a written warning highlighting specific gaps. Pair with coaching on time management and code quality. Re-evaluate in 4–6 weeks before escalating to a PIP.",
                    score -> score.overall() < 72 || score.rating() < 3.5 || score.misses() >= 3
            ),
            new ActionRule(
                    "KEEP",
                    "Employee is performing acceptably and should remain on the team.",
                    "Continue regular performance reviews. Address minor gaps through mentoring rather than disciplinary action.",
                    score -> true
            )
    );

    private record ActionRule(String action, String summary, String explanation, Predicate<PerformanceScore> predicate) {}
    private record PerformanceScore(double overall, double completion, double attendance, double rating, int bugs, int misses) {}

    private String buildPrompt(String employeeName, PerformanceMetricsDTO m) {
        return """
                You are an HR performance analyst for an IT services company. Analyze this employee's performance \
                holistically — weigh all metrics together, not just one threshold.

                Employee: %s
                Project Completion Rate: %s%%
                Attendance: %s%%
                Client Rating: %s/5
                Bug Count: %d
                Missed Deadlines: %d

                Should HR:
                - Give a formal WARNING?
                - Put on a Performance Improvement Plan (PIP)?
                - REPLACE the employee?
                - KEEP the employee?

                Respond ONLY with valid JSON in this exact schema:
                {
                  "recommendedAction": "WARNING" | "PIP" | "KEEP" | "REPLACE",
                  "summary": "one sentence recommendation",
                  "explanation": "2-4 paragraph human-like HR explanation considering all metrics together",
                  "riskFactors": ["..."],
                  "strengths": ["..."],
                  "confidenceScore": 0.0 to 1.0
                }
                """.formatted(
                employeeName,
                formatPct(safe(m.getTaskCompletion())),
                formatPct(safe(m.getAttendanceScore())),
                formatRating(safe(m.getClientRating())),
                m.getBugCount() != null ? m.getBugCount() : 0,
                m.getDeadlineMisses() != null ? m.getDeadlineMisses() : 0
        );
    }

    private String buildExplanation(String name, PerformanceMetricsDTO m, List<String> risks,
                                    List<String> strengths, String recommendation) {
        StringBuilder sb = new StringBuilder();
        sb.append(name).append("'s recent performance shows completion at ")
                .append(formatPct(safe(m.getTaskCompletion()))).append(", attendance at ")
                .append(formatPct(safe(m.getAttendanceScore()))).append(", and a client rating of ")
                .append(formatRating(safe(m.getClientRating()))).append("/5. ");
        sb.append("Quality indicators include ").append(m.getBugCount() != null ? m.getBugCount() : 0)
                .append(" bugs and ").append(m.getDeadlineMisses() != null ? m.getDeadlineMisses() : 0)
                .append(" missed deadlines. ");
        if (!strengths.isEmpty()) {
            sb.append("Notable strengths: ").append(String.join("; ", strengths)).append(". ");
        }
        if (!risks.isEmpty()) {
            sb.append("Key concerns: ").append(String.join("; ", risks)).append(". ");
        }
        sb.append(recommendation);
        return sb.toString();
    }

    private List<String> readStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) {
            node.forEach(item -> list.add(item.asText()));
        }
        return list;
    }

    private double safe(Double value) {
        return value != null ? value : 0;
    }

    private String formatPct(double value) {
        return value % 1 == 0 ? String.valueOf((int) value) : String.format("%.1f", value);
    }

    private String formatRating(double value) {
        return value % 1 == 0 ? String.valueOf((int) value) : String.format("%.1f", value);
    }
}
