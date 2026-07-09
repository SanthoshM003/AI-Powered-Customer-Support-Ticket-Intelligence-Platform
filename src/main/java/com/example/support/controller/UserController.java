package com.example.support.controller;

import com.example.support.dto.RegisterUserRequest;
import com.example.support.model.AppUser;
import com.example.support.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public AppUser register(@Valid @RequestBody RegisterUserRequest request) {
        return userService.register(request);
    }

    @GetMapping
    public List<AppUser> getUsers() {
        return userService.getUsers();
    }
}
