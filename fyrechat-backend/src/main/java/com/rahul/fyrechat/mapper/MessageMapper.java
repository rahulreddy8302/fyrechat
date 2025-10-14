package com.rahul.fyrechat.mapper;

import com.rahul.fyrechat.dto.MessageDtos.MessageResponse;
import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.Message;
import com.rahul.fyrechat.entity.User;

public class MessageMapper {
    public static MessageResponse toResponse(Message m, User other, Conversation c) {
        Long toUserId = (m.getSender().getId().equals(c.getUserA().getId())) ? c.getUserB().getId() : c.getUserA().getId();
        return new MessageResponse(
                m.getId(), c.getId(), m.getSender().getId(), toUserId,
                m.getContent(),
                m.getCreatedAt().toEpochMilli(),
                m.isDelivered(), m.isRead()
        );
    }
}