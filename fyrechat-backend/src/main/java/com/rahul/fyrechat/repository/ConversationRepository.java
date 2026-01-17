package com.rahul.fyrechat.repository;

import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    // ordered pair query
    Optional<Conversation> findByUserAAndUserB(User userA, User userB);

    @Query("""
        select c from Conversation c
        where c.userA.id = :uid or c.userB.id = :uid
        order by c.id desc
        """)
    List<Conversation> findAllForUser(@Param("uid") Long uid);
}