package com.optibench.dto;

public class BenchAgingDTO {
    private Integer zeroToThirtyDays;
    private Integer thirtyOneToSixtyDays;
    private Integer sixtyOneToNinetyDays;
    private Integer ninetyPlusDays;

    public BenchAgingDTO() {}

    public BenchAgingDTO(Integer zeroToThirtyDays, Integer thirtyOneToSixtyDays, 
                         Integer sixtyOneToNinetyDays, Integer ninetyPlusDays) {
        this.zeroToThirtyDays = zeroToThirtyDays;
        this.thirtyOneToSixtyDays = thirtyOneToSixtyDays;
        this.sixtyOneToNinetyDays = sixtyOneToNinetyDays;
        this.ninetyPlusDays = ninetyPlusDays;
    }

    public Integer getZeroToThirtyDays() { return zeroToThirtyDays; }
    public void setZeroToThirtyDays(Integer zeroToThirtyDays) { this.zeroToThirtyDays = zeroToThirtyDays; }
    public Integer getThirtyOneToSixtyDays() { return thirtyOneToSixtyDays; }
    public void setThirtyOneToSixtyDays(Integer thirtyOneToSixtyDays) { this.thirtyOneToSixtyDays = thirtyOneToSixtyDays; }
    public Integer getSixtyOneToNinetyDays() { return sixtyOneToNinetyDays; }
    public void setSixtyOneToNinetyDays(Integer sixtyOneToNinetyDays) { this.sixtyOneToNinetyDays = sixtyOneToNinetyDays; }
    public Integer getNinetyPlusDays() { return ninetyPlusDays; }
    public void setNinetyPlusDays(Integer ninetyPlusDays) { this.ninetyPlusDays = ninetyPlusDays; }
}
