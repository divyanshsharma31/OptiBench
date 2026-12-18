package com.optibench.repository;

import com.optibench.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    
    @Query("SELECT m FROM ChatMessage m WHERE " +
           "(m.senderId = :user1 AND m.receiverId = :user2) OR " +
           "(m.senderId = :user2 AND m.receiverId = :user1) " +
           "ORDER BY m.createdAt ASC")
    List<ChatMessage> findConversation(@Param("user1") UUID user1, @Param("user2") UUID user2);
    
    long countBySenderIdAndReceiverIdAndReadFalse(UUID senderId, UUID receiverId);
    
    @Modifying
    @Query("UPDATE ChatMessage m SET m.read = true WHERE m.senderId = :senderId AND m.receiverId = :receiverId AND m.read = false")
    void markAsRead(@Param("senderId") UUID senderId, @Param("receiverId") UUID receiverId);
    
    @Query("SELECT DISTINCT CASE WHEN m.senderId = :userId THEN m.receiverId ELSE m.senderId END " +
           "FROM ChatMessage m WHERE m.senderId = :userId OR m.receiverId = :userId")
    List<UUID> findConversationPartnerIds(@Param("userId") UUID userId);
    
    @Query("SELECT m FROM ChatMessage m WHERE " +
           "(m.senderId = :user1 AND m.receiverId = :user2) OR " +
           "(m.senderId = :user2 AND m.receiverId = :user1) " +
           "ORDER BY m.createdAt DESC LIMIT 1")
    Optional<ChatMessage> findLastMessage(@Param("user1") UUID user1, @Param("user2") UUID user2);
    
    long countByReceiverIdAndReadFalse(UUID receiverId);
}
