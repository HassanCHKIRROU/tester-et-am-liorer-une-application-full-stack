package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.SessionRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class SessionService {
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    public SessionService(SessionRepository sessionRepository, UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Crée une session avec validation
     */
    @Transactional
    public Session create(Session session) {
        log.debug("Creating new session: {}", session.getName());
        return this.sessionRepository.save(session);
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Supprime une session avec vérification d'existence
     */
    @Transactional
    public void delete(Long id) {
        log.debug("Deleting session with id: {}", id);
        
        // 1️⃣ Vérification de l'existence
        if (!this.sessionRepository.existsById(id)) {
            log.warn("Session not found with id: {}", id);
            throw new ResourceNotFoundException("Session", id);
        }
        
        // 2️⃣ Suppression
        this.sessionRepository.deleteById(id);
        log.info("Session deleted successfully: {}", id);
    }

    /**
     * Récupère toutes les sessions
     */
    public List<Session> findAll() {
        log.debug("Finding all sessions");
        return this.sessionRepository.findAll();
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Récupère une session avec vérification d'existence
     */
    public Session getById(Long id) {
        log.debug("Finding session by id: {}", id);
        return this.sessionRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Session not found with id: {}", id);
                    return new ResourceNotFoundException("Session", id);
                });
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Met à jour une session avec vérification d'existence
     */
    @Transactional
    public Session update(Long id, Session session) {
        log.debug("Updating session with id: {}", id);
        
        // 1️⃣ Vérification de l'existence
        if (!this.sessionRepository.existsById(id)) {
            log.warn("Session not found with id: {}", id);
            throw new ResourceNotFoundException("Session", id);
        }
        
        // 2️⃣ Mise à jour
        session.setId(id);
        Session updatedSession = this.sessionRepository.save(session);
        log.info("Session updated successfully: {}", id);
        return updatedSession;
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Participation d'un utilisateur à une session
     */
    @Transactional
    public void participate(Long sessionId, Long userId) {
        log.debug("User {} participating in session {}", userId, sessionId);
        
        // 1️⃣ Récupération de la session
        Session session = this.sessionRepository.findById(sessionId)
                .orElseThrow(() -> {
                    log.warn("Session not found with id: {}", sessionId);
                    return new ResourceNotFoundException("Session", sessionId);
                });
        
        // 2️⃣ Récupération de l'utilisateur
        User user = this.userRepository.findById(userId)
                .orElseThrow(() -> {
                    log.warn("User not found with id: {}", userId);
                    return new ResourceNotFoundException("User", userId);
                });

        // 3️⃣ Vérification que l'utilisateur ne participe pas déjà
        boolean alreadyParticipate = session.getUsers().stream()
                .anyMatch(o -> o.getId().equals(userId));
        
        if (alreadyParticipate) {
            log.warn("User {} already participates in session {}", userId, sessionId);
            throw new BadRequestException("User already participates in this session");
        }

        // 4️⃣ Ajout de l'utilisateur
        session.getUsers().add(user);
        this.sessionRepository.save(session);
        log.info("User {} successfully participated in session {}", userId, sessionId);
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Annulation de participation d'un utilisateur
     */
    @Transactional
    public void noLongerParticipate(Long sessionId, Long userId) {
        log.debug("User {} no longer participating in session {}", userId, sessionId);
        
        // 1️⃣ Récupération de la session
        Session session = this.sessionRepository.findById(sessionId)
                .orElseThrow(() -> {
                    log.warn("Session not found with id: {}", sessionId);
                    return new ResourceNotFoundException("Session", sessionId);
                });

        // 2️⃣ Vérification que l'utilisateur participe bien
        boolean alreadyParticipate = session.getUsers().stream()
                .anyMatch(o -> o.getId().equals(userId));
        
        if (!alreadyParticipate) {
            log.warn("User {} does not participate in session {}", userId, sessionId);
            throw new BadRequestException("User does not participate in this session");
        }

        // 3️⃣ Retrait de l'utilisateur
        session.setUsers(session.getUsers().stream()
                .filter(user -> !user.getId().equals(userId))
                .collect(Collectors.toList()));

        this.sessionRepository.save(session);
        log.info("User {} no longer participates in session {}", userId, sessionId);
    }

    /**
     * ✅ NOUVELLE MÉTHODE : Vérifie si une session existe
     */
    public boolean existsById(Long id) {
        return this.sessionRepository.existsById(id);
    }
}