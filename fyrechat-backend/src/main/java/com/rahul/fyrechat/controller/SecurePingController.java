package com.rahul.fyrechat.controller;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/secure")
public class SecurePingController {
    @GetMapping("/ping")
    public String ping() { return "pong (secure)"; }
}