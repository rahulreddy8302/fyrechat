package com.rahul.fyrechat.service;

import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ConversationService {
    private final ConversationRepository conversationRepo;

    @Transactional
    public Conversation findOrCreate(User u1, User u2) {
        // order by id to match unique constraint (userA.id < userB.id)
        User a = u1.getId() <= u2.getId() ? u1 : u2;
        User b = u1.getId() <= u2.getId() ? u2 : u1;

        return conversationRepo.findByUserAAndUserB(a, b)
                .orElseGet(() -> conversationRepo.save(
                        Conversation.builder().userA(a).userB(b).build()
                ));
    }
}