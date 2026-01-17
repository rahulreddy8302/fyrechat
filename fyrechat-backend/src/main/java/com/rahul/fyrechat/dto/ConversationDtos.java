// com/rahul/fyrechat/dto/ConversationDtos.java
package com.rahul.fyrechat.dto;

import com.rahul.fyrechat.dto.UserDtos.UserMini;

public class ConversationDtos {
    public record ConversationMini(Long conversationId, UserMini otherUser) {}
}