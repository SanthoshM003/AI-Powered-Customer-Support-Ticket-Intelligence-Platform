package com.example.support.service;

import com.example.support.dto.RegisterUserRequest;
import com.example.support.model.AppUser;
import com.example.support.model.Role;
import com.example.support.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public AppUser register(RegisterUserRequest request) {
        AppUser user = new AppUser();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role() == null ? Role.CUSTOMER : request.role());
        return userRepository.save(user);
    }

    public List<AppUser> getUsers() {
        return userRepository.findAll();
    }
}
