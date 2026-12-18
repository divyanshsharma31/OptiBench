package com.optibench.service;

import com.optibench.model.ChatMessage;
import com.optibench.model.User;
import com.optibench.model.enums.UserRole;
import com.optibench.repository.ChatMessageRepository;
import com.optibench.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatService {
    
    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;
    
    public ChatService(ChatMessageRepository chatMessageRepository, UserRepository userRepository) {
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
    }
    
    public List<Map<String, Object>> getChatableUsers(UUID currentUserId) {
        User currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<UserRole> allowedRoles = getAllowedRoles(currentUser.getRole());
        List<User> users = userRepository.findByRoleInAndEnabledTrue(allowedRoles);
        
        return users.stream()
                .filter(u -> !u.getId().equals(currentUserId))
                .map(u -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("id", u.getId());
                    map.put("email", u.getEmail());
                    map.put("role", u.getRole().name());
                    return map;
                })
                .collect(Collectors.toList());
    }
    
    public List<Map<String, Object>> getConversations(UUID currentUserId) {
        List<UUID> partnerIds = chatMessageRepository.findConversationPartnerIds(currentUserId);
        
        List<Map<String, Object>> conversations = new ArrayList<>();
        for (UUID partnerId : partnerIds) {
            Optional<User> partnerOpt = userRepository.findById(partnerId);
            if (partnerOpt.isEmpty()) continue;
            
            User partner = partnerOpt.get();
            Optional<ChatMessage> lastMessageOpt = chatMessageRepository.findLastMessage(currentUserId, partnerId);
            long unreadCount = chatMessageRepository.countBySenderIdAndReceiverIdAndReadFalse(partnerId, currentUserId);
            
            Map<String, Object> conv = new LinkedHashMap<>();
            conv.put("partnerId", partner.getId());
            conv.put("partnerEmail", partner.getEmail());
            conv.put("partnerRole", partner.getRole().name());
            
            if (lastMessageOpt.isPresent()) {
                ChatMessage lastMsg = lastMessageOpt.get();
                conv.put("lastMessage", lastMsg.getContent());
                conv.put("lastMessageTime", lastMsg.getCreatedAt().toString());
                conv.put("lastMessageSenderId", lastMsg.getSenderId());
                conv.put("lastMessageIsMine", lastMsg.getSenderId().equals(currentUserId));
                conv.put("lastMessageRead", lastMsg.isRead());
            }
            
            conv.put("unreadCount", unreadCount);
            conversations.add(conv);
        }
        
        conversations.sort((a, b) -> {
            String timeA = (String) a.get("lastMessageTime");
            String timeB = (String) b.get("lastMessageTime");
            if (timeA == null && timeB == null) return 0;
            if (timeA == null) return 1;
            if (timeB == null) return -1;
            return timeB.compareTo(timeA);
        });
        
        return conversations;
    }
    
    @Transactional
    public List<ChatMessage> getMessages(UUID currentUserId, UUID partnerId) {
        chatMessageRepository.markAsRead(partnerId, currentUserId);
        return chatMessageRepository.findConversation(currentUserId, partnerId);
    }
    
    @Transactional
    public ChatMessage sendMessage(UUID senderId, UUID receiverId, String content) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));
        
        if (!canChat(sender.getRole(), receiver.getRole())) {
            throw new RuntimeException("You are not allowed to chat with this user based on role restrictions");
        }
        
        ChatMessage message = new ChatMessage();
        message.setSenderId(senderId);
        message.setReceiverId(receiverId);
        message.setContent(content);
        
        return chatMessageRepository.save(message);
    }
    
    public long getUnreadCount(UUID userId) {
        return chatMessageRepository.countByReceiverIdAndReadFalse(userId);
    }
    
    private boolean canChat(UserRole senderRole, UserRole receiverRole) {
        List<UserRole> allowed = getAllowedRoles(senderRole);
        return allowed.contains(receiverRole);
    }
    
    private List<UserRole> getAllowedRoles(UserRole role) {
        return switch (role) {
            case ADMIN -> List.of(UserRole.HR_MANAGER, UserRole.RESOURCE_MANAGER);
            case HR_MANAGER -> List.of(UserRole.ADMIN, UserRole.RESOURCE_MANAGER, UserRole.EMPLOYEE);
            case RESOURCE_MANAGER -> List.of(UserRole.ADMIN, UserRole.HR_MANAGER, UserRole.EMPLOYEE);
            case EMPLOYEE -> List.of(UserRole.HR_MANAGER, UserRole.RESOURCE_MANAGER, UserRole.EMPLOYEE);
        };
    }
}
