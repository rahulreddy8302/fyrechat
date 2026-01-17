// com/rahul/fyrechat/controller/UserController.java
package com.rahul.fyrechat.controller;

import com.rahul.fyrechat.dto.UserDtos.*;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.UserRepository;
import com.rahul.fyrechat.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final CurrentUser currentUser;
    private final UserRepository userRepo;

    @GetMapping("/me")
    public MeResponse me(org.springframework.security.core.Authentication auth) {
        User me = currentUser.require(auth);
        return new MeResponse(me.getId(), me.getUsername(), me.getEmail());
    }

    // /api/users/search?q=ra
    @GetMapping("/search")
    public List<UserMini> search(@RequestParam("q") String q) {
        return userRepo
                .findTop10ByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q)
                .stream()
                .map(u -> new UserMini(u.getId(), u.getUsername(), u.getEmail()))
                .toList();
    }
}