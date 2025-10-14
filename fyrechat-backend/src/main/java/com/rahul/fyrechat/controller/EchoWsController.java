package com.rahul.fyrechat.controller;

import com.rahul.fyrechat.dto.EchoMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class EchoWsController {

    private final SimpMessagingTemplate messagingTemplate;

    // 1) Broadcast echo
    @MessageMapping("/echo")               // client sends to /app/echo
    @SendTo("/topic/echo")                 // everyone subscribed here receives
    public EchoMessage echo(EchoMessage msg, Principal principal) {
        String user = principal != null ? principal.getName() : "anonymous";
        return new EchoMessage(msg.text(), user);
    }

    // 2) Private echo to the sender only
    @MessageMapping("/echo-me")            // client sends to /app/echo-me
    public void echoMe(EchoMessage msg, Principal principal) {
        String user = principal != null ? principal.getName() : "anonymous";
        messagingTemplate.convertAndSendToUser(user, "/queue/echo-me",
                new EchoMessage(msg.text(), user));
    }
}