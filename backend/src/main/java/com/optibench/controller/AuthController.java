package com.optibench.controller;

import com.optibench.dto.AuthRequest;
import com.optibench.dto.AuthResponse;
import com.optibench.dto.ChangePasswordRequest;
import com.optibench.model.User;
import com.optibench.security.JwtUtil;
import com.optibench.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    @org.springframework.beans.factory.annotation.Value("${auth.demo-password-reset.enabled:false}")
    private boolean demoPasswordResetEnabled;
    
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserService userService;
    
    public AuthController(AuthenticationManager authenticationManager, JwtUtil jwtUtil, UserService userService) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest authRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getEmail(), authRequest.getPassword())
            );
            
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String role = userDetails.getAuthorities().iterator().next().getAuthority();
            
            // Get User entity to access mustChangePassword and employeeId
            User user = userService.getUserByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            String employeeIdStr = user.getEmployeeId() != null ? user.getEmployeeId().toString() : null;
            String token = jwtUtil.generateToken(userDetails, user.isMustChangePassword(), employeeIdStr);
            
            return ResponseEntity.ok(new AuthResponse(
                    token,
                    "Bearer",
                    userDetails.getUsername(),
                    role.replace("ROLE_", ""),
                    user.isMustChangePassword(),
                    employeeIdStr
            ));
        } catch (Exception e) {
            System.err.println("Authentication failed for user: " + authRequest.getEmail());
            e.printStackTrace();
            throw e;
        }
    }
    
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(@RequestBody ChangePasswordRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        userService.changePassword(email, request.getOldPassword(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
    
    @PostMapping("/forgot-password")
    public ResponseEntity<AuthResponse> forgotPassword(@RequestBody AuthRequest authRequest) {
        if (!demoPasswordResetEnabled) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN,
                    "Contact your administrator to reset your password.");
        }
        // Reset password directly (insecure for prod, used for demo testing)
        userService.resetPasswordDirectly(authRequest.getEmail(), authRequest.getPassword());
        
        // Auto-login with the new password
        return login(authRequest);
    }
}
