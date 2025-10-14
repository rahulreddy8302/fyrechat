package com.rahul.fyrechat.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(name = "messages",
        indexes = {
                @Index(name="idx_messages_conversation", columnList="conversation_id"),
                @Index(name="idx_messages_sender", columnList="sender_id"),
                @Index(name="idx_messages_created_at", columnList="createdAt")
        })
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Message {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    @JoinColumn(name = "conversation_id", nullable=false)
    private Conversation conversation;

    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable=false)
    private User sender;

    @Column(nullable=false, length=2000)
    private String content;

    @CreationTimestamp
    @Column(nullable=false, updatable=false)
    private Instant createdAt;

    @Column(nullable=false)
    private boolean delivered = false;

    @Column(nullable=false)
    private boolean read = false;
}