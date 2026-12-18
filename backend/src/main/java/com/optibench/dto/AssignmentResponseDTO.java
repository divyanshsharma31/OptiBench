package com.optibench.dto;

public class AssignmentResponseDTO {
    private boolean success;
    private boolean warning;
    private String message;

    public AssignmentResponseDTO() {}

    public AssignmentResponseDTO(boolean success, boolean warning, String message) {
        this.success = success;
        this.warning = warning;
        this.message = message;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public boolean isWarning() {
        return warning;
    }

    public void setWarning(boolean warning) {
        this.warning = warning;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
