package com.rahul.fyrechat.repository;

import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.Message;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByConversationOrderByCreatedAtAsc(Conversation conversation);
    List<Message> findByConversationOrderByCreatedAtDesc(Conversation conversation, Pageable pageable);
}