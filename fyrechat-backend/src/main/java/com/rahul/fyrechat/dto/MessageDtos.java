package com.rahul.fyrechat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class MessageDtos {
    public record SendMessageRequest(
            @NotNull Long toUserId,
            @NotBlank String content
    ) {}

    public record SendToUserRequest(
            @NotBlank String to,   // username or email
            @NotBlank String content
    ) {}

    public record MessageResponse(
            Long id, Long conversationId, Long senderId, Long toUserId,
            String content, long createdAtEpochMs, boolean delivered, boolean read
    ) {}
}