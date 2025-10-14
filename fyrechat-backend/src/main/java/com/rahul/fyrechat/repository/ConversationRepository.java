package com.rahul.fyrechat.repository;

import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    // ordered pair query
    Optional<Conversation> findByUserAAndUserB(User userA, User userB);
}