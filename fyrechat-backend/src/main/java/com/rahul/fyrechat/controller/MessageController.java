package com.rahul.fyrechat.controller;

import com.rahul.fyrechat.dto.MessageDtos.*;
import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.ConversationRepository;
import com.rahul.fyrechat.repository.UserRepository;
import com.rahul.fyrechat.security.CurrentUser;
import com.rahul.fyrechat.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

import static com.rahul.fyrechat.mapper.MessageMapper.toResponse;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {
    private final MessageService messageService;
    private final CurrentUser currentUser;
    private final UserRepository userRepo;
    private final ConversationRepository conversationRepo;

    // POST /api/messages
    @PostMapping
    public ResponseEntity<MessageResponse> send(@RequestBody @Valid SendMessageRequest req,
                                                Authentication auth) {
        User sender = currentUser.require(auth);
        User receiver = userRepo.findById(req.toUserId()).orElseThrow();

        var resp = messageService.send(sender, receiver, req.content());
        return ResponseEntity.ok(resp);
    }

    // GET /api/messages/history?conversationId=1&page=0&size=50&asc=false
    @GetMapping("/history")
    public ResponseEntity<List<MessageResponse>> history(
            @RequestParam Long conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "false") boolean asc) {

        Conversation c = conversationRepo.findById(conversationId).orElseThrow();
        var msgs = messageService.history(c, page, size, !(!asc)) // normalize
                .stream().map(m -> toResponse(m, null, c)).toList();

        // If returned in DESC order, client can reverse to render
        return ResponseEntity.ok(msgs);
    }

    @PostMapping("/send")
    public ResponseEntity<MessageResponse> sendByUsernameOrEmail(
            @RequestBody @Valid SendToUserRequest req,
            Authentication auth
    ) {
        User sender = currentUser.require(auth);

        User receiver = userRepo.findByUsername(req.to())
                .orElseGet(() -> userRepo.findByEmail(req.to())
                        .orElseThrow(() -> new RuntimeException("Receiver not found")));

        var resp = messageService.send(sender, receiver, req.content());
        return ResponseEntity.ok(resp);
    }
}