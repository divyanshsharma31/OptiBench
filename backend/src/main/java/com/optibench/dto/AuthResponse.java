package com.optibench.dto;

public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private String email;
    private String role;
    private boolean mustChangePassword;
    private String employeeId;
    
    public AuthResponse() {}
    
    public AuthResponse(String token, String type, String email, String role) {
        this.token = token;
        this.type = type;
        this.email = email;
        this.role = role;
    }
    
    public AuthResponse(String token, String type, String email, String role, boolean mustChangePassword, String employeeId) {
        this.token = token;
        this.type = type;
        this.email = email;
        this.role = role;
        this.mustChangePassword = mustChangePassword;
        this.employeeId = employeeId;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public boolean isMustChangePassword() { return mustChangePassword; }
    public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
}
