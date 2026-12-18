package com.optibench.controller;

import com.optibench.model.ChatMessage;
import com.optibench.model.User;
import com.optibench.repository.UserRepository;
import com.optibench.service.ChatService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
@Tag(name = "Chat", description = "One-to-one messaging endpoints")
public class ChatController {
    
    private final ChatService chatService;
    private final UserRepository userRepository;
    
    public ChatController(ChatService chatService, UserRepository userRepository) {
        this.chatService = chatService;
        this.userRepository = userRepository;
    }
    
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getChatableUsers() {
        User currentUser = getCurrentUser();
        return ResponseEntity.ok(chatService.getChatableUsers(currentUser.getId()));
    }
    
    @GetMapping("/conversations")
    public ResponseEntity<List<Map<String, Object>>> getConversations() {
        User currentUser = getCurrentUser();
        return ResponseEntity.ok(chatService.getConversations(currentUser.getId()));
    }
    
    @GetMapping("/messages/{partnerId}")
    public ResponseEntity<List<Map<String, Object>>> getMessages(@PathVariable UUID partnerId) {
        User currentUser = getCurrentUser();
        List<ChatMessage> messages = chatService.getMessages(currentUser.getId(), partnerId);
        
        // Enrich messages with email for frontend identification
        User partner = userRepository.findById(partnerId).orElse(null);
        String currentEmail = currentUser.getEmail();
        String partnerEmail = partner != null ? partner.getEmail() : "";
        
        List<Map<String, Object>> enriched = messages.stream().map(m -> {
            Map<String, Object> map = new java.util.LinkedHashMap<>();
            map.put("id", m.getId());
            map.put("senderId", m.getSenderId());
            map.put("receiverId", m.getReceiverId());
            map.put("senderEmail", m.getSenderId().equals(currentUser.getId()) ? currentEmail : partnerEmail);
            map.put("content", m.getContent());
            map.put("read", m.isRead());
            map.put("createdAt", m.getCreatedAt());
            return map;
        }).toList();
        
        return ResponseEntity.ok(enriched);
    }
    
    @PostMapping("/messages/{partnerId}")
    public ResponseEntity<ChatMessage> sendMessage(@PathVariable UUID partnerId, @RequestBody Map<String, String> body) {
        User currentUser = getCurrentUser();
        String content = body.get("content");
        return ResponseEntity.ok(chatService.sendMessage(currentUser.getId(), partnerId, content));
    }
    
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        User currentUser = getCurrentUser();
        return ResponseEntity.ok(Map.of("count", chatService.getUnreadCount(currentUser.getId())));
    }
}
