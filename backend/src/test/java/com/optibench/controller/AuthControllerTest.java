package com.optibench.controller;

import com.optibench.dto.AuthRequest;
import com.optibench.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

class AuthControllerTest {
    @Test
    void unauthenticatedDemoResetCannotChangePasswordsByDefault() {
        UserService users = mock(UserService.class);
        AuthController controller = new AuthController(null, null, users);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.forgotPassword(new AuthRequest()));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
        verifyNoInteractions(users);
    }
}
