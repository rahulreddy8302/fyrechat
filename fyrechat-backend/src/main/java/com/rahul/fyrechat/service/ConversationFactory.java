package com.rahul.fyrechat.service;

import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import org.springframework.stereotype.Component;


@Component
public class ConversationFactory {

    public Conversation ordered(User u1, User u2) {
        if (u1.getId() <= u2.getId()) {
            return Conversation.builder().userA(u1).userB(u2).build();
        }
        return Conversation.builder().userA(u2).userB(u1).build();
    }
}
