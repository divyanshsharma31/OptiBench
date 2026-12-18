package com.optibench.dto;

public class AIInsightDTO {
    private String insight;
    private String type; // "DEMAND_INCREASE", "SHORTAGE", "ALLOCATION_READY", "RESKILLING_NEEDED"
    private Integer impact; // percentage or count

    public AIInsightDTO() {}

    public AIInsightDTO(String insight, String type, Integer impact) {
        this.insight = insight;
        this.type = type;
        this.impact = impact;
    }

    public String getInsight() { return insight; }
    public void setInsight(String insight) { this.insight = insight; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Integer getImpact() { return impact; }
    public void setImpact(Integer impact) { this.impact = impact; }
}
