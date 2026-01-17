// com/rahul/fyrechat/service/ConversationViewService.java
package com.rahul.fyrechat.service;

import com.rahul.fyrechat.dto.ConversationDtos.ConversationMini;
import com.rahul.fyrechat.dto.UserDtos.UserMini;
import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ConversationViewService {
    private final ConversationRepository convRepo;

    public List<ConversationMini> listFor(User me) {
        return convRepo.findAllForUser(me.getId()).stream().map(c -> {
            User other = c.getUserA().getId().equals(me.getId()) ? c.getUserB() : c.getUserA();
            return new ConversationMini(c.getId(), new UserMini(other.getId(), other.getUsername(), other.getEmail()));
        }).toList();
    }
}