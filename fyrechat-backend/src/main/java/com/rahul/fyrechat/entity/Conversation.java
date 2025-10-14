package com.rahul.fyrechat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "conversations",
        uniqueConstraints = {
                @UniqueConstraint(name="uk_conversation_pair", columnNames = {"user_a_id","user_b_id"})
        })
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Conversation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    @JoinColumn(name = "user_a_id", nullable=false)
    private User userA;

    @ManyToOne(optional=false, fetch=FetchType.LAZY)
    @JoinColumn(name = "user_b_id", nullable=false)
    private User userB;
}