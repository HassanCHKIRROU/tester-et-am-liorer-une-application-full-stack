package com.openclassrooms.starterjwt.controllers;

import com.openclassrooms.starterjwt.dto.SessionDto;
import com.openclassrooms.starterjwt.exception.InvalidIdFormatException;
import com.openclassrooms.starterjwt.mapper.SessionMapper;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.services.SessionService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/session")
public class SessionController {
	
    private final SessionMapper sessionMapper;
    private final SessionService sessionService;
    
    

    public SessionController(SessionService sessionService,
                             SessionMapper sessionMapper) {
        this.sessionMapper = sessionMapper;
        this.sessionService = sessionService;
    }

    
    
    
    @GetMapping("/{id}")
    public ResponseEntity<SessionDto> findById(@PathVariable("id") String id) {
        Long sessionId = parseId(id);
        //  Le Service gère déjà la vérification d'existence
        Session session = this.sessionService.getById(sessionId);
        return ResponseEntity.ok(this.sessionMapper.toDto(session));
    }

    
    
    @GetMapping
    public ResponseEntity<List<SessionDto>> findAll() {
        List<Session> sessions = this.sessionService.findAll();
        return ResponseEntity.ok(this.sessionMapper.toDto(sessions));
    }

    
    
    @PostMapping
    public ResponseEntity<SessionDto> create(@Valid @RequestBody SessionDto sessionDto) {
        log.info("Creating session: {}", sessionDto);
        Session session = this.sessionService.create(this.sessionMapper.toEntity(sessionDto));
        log.info("Session created: {}", session);
        return ResponseEntity.ok(this.sessionMapper.toDto(session));
    }

    
    
    @PutMapping("/{id}")
    public ResponseEntity<SessionDto> update(
            @PathVariable("id") String id, 
            @Valid @RequestBody SessionDto sessionDto) {
        Long sessionId = parseId(id);
        //  Le Service gère déjà la vérification d'existence
        Session session = this.sessionService.update(sessionId, this.sessionMapper.toEntity(sessionDto));
        return ResponseEntity.ok(this.sessionMapper.toDto(session));
    }

    
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") String id) {
        Long sessionId = parseId(id);
        //  Le Service gère déjà la vérification d'existence
        this.sessionService.delete(sessionId);
        return ResponseEntity.ok().build();
    }

    
    
    @PostMapping("/{id}/participate/{userId}")
    public ResponseEntity<Void> participate(
            @PathVariable("id") String id, 
            @PathVariable("userId") String userId) {
        Long sessionId = parseId(id);
        Long userIdLong = parseId(userId);
        //  Le Service gère toute la logique métier
        this.sessionService.participate(sessionId, userIdLong);
        return ResponseEntity.ok().build();
    }

    
    
    @DeleteMapping("/{id}/participate/{userId}")
    public ResponseEntity<Void> noLongerParticipate(
            @PathVariable("id") String id, 
            @PathVariable("userId") String userId) {
        Long sessionId = parseId(id);
        Long userIdLong = parseId(userId);
        //  Le Service gère toute la logique métier
        this.sessionService.noLongerParticipate(sessionId, userIdLong);
        return ResponseEntity.ok().build();
    }

    
    
    /**
     * Méthode utilitaire pour parser un ID en Long
     * @throws InvalidIdFormatException si l'ID n'est pas un nombre valide
     */
    private Long parseId(String id) {
        try {
            return Long.valueOf(id);
        } catch (NumberFormatException e) {
            throw new InvalidIdFormatException(id);
        }
    }
}