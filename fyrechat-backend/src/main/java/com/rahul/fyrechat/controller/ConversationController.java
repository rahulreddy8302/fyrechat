// com/rahul/fyrechat/controller/ConversationController.java
package com.rahul.fyrechat.controller;

import com.rahul.fyrechat.dto.ConversationDtos.ConversationMini;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.security.CurrentUser;
import com.rahul.fyrechat.service.ConversationViewService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {
    private final CurrentUser currentUser;
    private final ConversationViewService viewService;

    @GetMapping
    public List<ConversationMini> list(org.springframework.security.core.Authentication auth) {
        User me = currentUser.require(auth);
        return viewService.listFor(me);
    }
}