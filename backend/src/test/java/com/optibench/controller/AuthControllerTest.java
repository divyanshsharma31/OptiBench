package com.optibench.controller;

import com.optibench.dto.AuthRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AuthControllerTest {
    @Test
    void unauthenticatedDemoResetCannotChangePasswordsByDefault() {
        AuthController controller = new AuthController(null, null, null);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.forgotPassword(new AuthRequest()));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
    }
}
