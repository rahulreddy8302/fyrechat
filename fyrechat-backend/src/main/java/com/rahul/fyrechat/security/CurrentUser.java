package com.rahul.fyrechat.security;

import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentUser {
    private final UserRepository userRepo;

    public User require(Authentication auth) {
        String username = auth.getName(); // from UserDetails.getUsername()
        return userRepo.findByUsername(username).orElseThrow();
    }
}