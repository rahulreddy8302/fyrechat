package com.rahul.fyrechat.service;

import com.rahul.fyrechat.dto.MessageDtos.MessageResponse;
import com.rahul.fyrechat.entity.Conversation;
import com.rahul.fyrechat.entity.Message;
import com.rahul.fyrechat.entity.User;
import com.rahul.fyrechat.mapper.MessageMapper;
import com.rahul.fyrechat.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {
    private final ConversationService conversationService;
    private final MessageRepository messageRepo;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public MessageResponse send(User sender, User receiver, String content) {
        Conversation c = conversationService.findOrCreate(sender, receiver);

        Message saved = messageRepo.save(
                Message.builder()
                        .conversation(c)
                        .sender(sender)
                        .content(content)
                        .delivered(false)
                        .read(false)
                        .build()
        );

        // Emit to both users:
        var resp = MessageMapper.toResponse(saved, receiver, c);

        // conversation room (both clients may subscribe):
        messagingTemplate.convertAndSend("/topic/conversations/" + c.getId(), resp);

        // direct to the other user:
        messagingTemplate.convertAndSendToUser(receiver.getUsername(), "/queue/messages", resp);

        return resp;
    }

    @Transactional(readOnly = true)
    public List<Message> history(Conversation c, int page, int size, boolean ascending) {
        if (ascending) {
            // Full asc (no paging) path is available, but prefer paging:
            return messageRepo.findByConversationOrderByCreatedAtAsc(c);
        }
        return messageRepo.findByConversationOrderByCreatedAtDesc(c, PageRequest.of(page, size));
    }
}