package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.SessionRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SessionServiceTest {

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SessionService sessionService;

    private Session mockSession;
    private User mockUser;

    @BeforeEach
    void setUp() {
        mockUser = new User();
        mockUser.setId(1L);
        mockUser.setEmail("test@test.com");

        mockSession = new Session();
        mockSession.setId(1L);
        mockSession.setName("Yoga Class");
        mockSession.setDescription("Morning yoga session");
        mockSession.setDate(new Date());
        mockSession.setUsers(new ArrayList<>(Collections.singletonList(mockUser)));
        mockSession.setCreatedAt(LocalDateTime.now());
        mockSession.setUpdatedAt(LocalDateTime.now());
    }

    
    
    @Test
    void create_ShouldSaveSession() {
        // Arrange
        when(sessionRepository.save(mockSession)).thenReturn(mockSession);

        // Act
        Session result = sessionService.create(mockSession);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getName()).isEqualTo("Yoga Class");
        verify(sessionRepository).save(mockSession);
    }

    
    
    @Test
    void findAll_ShouldReturnAllSessions() {
        // Arranger
        List<Session> sessions = Collections.singletonList(mockSession);
        when(sessionRepository.findAll()).thenReturn(sessions);

        // Act
        List<Session> result = sessionService.findAll();

        // Assert
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Yoga Class");
        verify(sessionRepository).findAll();
    }

    
    
    @Test
    void getById_ShouldReturnSession_WhenSessionExists() {
        // Arrange
        when(sessionRepository.findById(1L)).thenReturn(Optional.of(mockSession));

        // Act
        Session result = sessionService.getById(1L);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        verify(sessionRepository).findById(1L);
    }

    
    
    
    @Test
    void getById_ShouldThrowException_WhenSessionNotFound() {
        // Arrange
        when(sessionRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> sessionService.getById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Session not found");
    }

    
    
    
    @Test
    void update_ShouldUpdateSession_WhenSessionExists() {
        // Arrange
        Session updatedSession = new Session();
        updatedSession.setName("Updated Yoga Class");
        updatedSession.setDescription("Updated description");
        updatedSession.setDate(new Date());

        when(sessionRepository.existsById(1L)).thenReturn(true);
        when(sessionRepository.save(any(Session.class))).thenReturn(updatedSession);

        // Act
        Session result = sessionService.update(1L, updatedSession);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Updated Yoga Class");
        verify(sessionRepository).save(any(Session.class));
    }

    
    
    
    @Test
    void update_ShouldThrowException_WhenSessionNotFound() {
        // Arrange
        when(sessionRepository.existsById(999L)).thenReturn(false);

        // Act & Assert
        assertThatThrownBy(() -> sessionService.update(999L, mockSession))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Session not found");
    }

    
    
    
    @Test
    void delete_ShouldDeleteSession_WhenSessionExists() {
        // Arrange
        when(sessionRepository.existsById(1L)).thenReturn(true);

        // Act
        sessionService.delete(1L);

        // Assert
        verify(sessionRepository).deleteById(1L);
    }

    
    
    @Test
    void delete_ShouldThrowException_WhenSessionNotFound() {
        // Arrange
        when(sessionRepository.existsById(999L)).thenReturn(false);

        // Act & Assert
        assertThatThrownBy(() -> sessionService.delete(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Session not found");
    }

    
    
    
    @Test
    void participate_ShouldAddUserToSession() {
        // Arrange
        User newUser = new User();
        newUser.setId(2L);
        
        when(sessionRepository.findById(1L)).thenReturn(Optional.of(mockSession));
        when(userRepository.findById(2L)).thenReturn(Optional.of(newUser));

        // Act
        sessionService.participate(1L, 2L);

        // Assert
        assertThat(mockSession.getUsers()).contains(newUser);
        verify(sessionRepository).save(mockSession);
    }
    
    
    
    
    @Test
    void participate_ShouldThrowException_WhenUserAlreadyParticipates() {
        // Arrange
        User existingUser = new User();
        existingUser.setId(1L);
        mockSession.setUsers(new ArrayList<>(Collections.singletonList(existingUser)));

        when(sessionRepository.findById(1L)).thenReturn(Optional.of(mockSession));
        when(userRepository.findById(1L)).thenReturn(Optional.of(existingUser));

        // Act & Assert
        assertThatThrownBy(() -> sessionService.participate(1L, 1L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("already participates");
    }

    
    
    
    @Test
    void participate_ShouldThrowException_WhenSessionNotFound() {
        // Arrange
        when(sessionRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> sessionService.participate(999L, 1L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Session not found");
    }

    
    
    
    
    @Test
    void noLongerParticipate_ShouldRemoveUserFromSession() {
        // Arrange
        mockSession.getUsers().add(mockUser);
        when(sessionRepository.findById(1L)).thenReturn(Optional.of(mockSession));

        // Act
        sessionService.noLongerParticipate(1L, 1L);

        // Assert
        assertThat(mockSession.getUsers()).doesNotContain(mockUser);
        verify(sessionRepository).save(mockSession);
    }

    
    
    
    
    @Test
    void noLongerParticipate_ShouldThrowException_WhenUserDoesNotParticipate() {
        // Arrange
        mockSession.setUsers(new ArrayList<>());
        when(sessionRepository.findById(1L)).thenReturn(Optional.of(mockSession));

        // Act & Assert
        assertThatThrownBy(() -> sessionService.noLongerParticipate(1L, 1L))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("does not participate");
    }

    
    
    
    
    @Test
    void existsById_ShouldReturnTrue_WhenSessionExists() {
        // Arrange
        when(sessionRepository.existsById(1L)).thenReturn(true);

        // Act
        boolean result = sessionService.existsById(1L);

        // Assert
        assertThat(result).isTrue();
    }
}