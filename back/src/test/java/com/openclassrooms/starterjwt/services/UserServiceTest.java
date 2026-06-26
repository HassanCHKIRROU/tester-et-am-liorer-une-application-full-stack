package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.exception.UnauthorizedException;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private SecurityContext securityContext;

    @Mock
    private Authentication authentication;

    @Mock
    private UserDetails userDetails;

    @InjectMocks
    private UserService userService;

    private User mockUser;

    @BeforeEach
    void setUp() {
        mockUser = new User();
        mockUser.setId(1L);
        mockUser.setEmail("test@test.com");
        mockUser.setFirstName("John");
        mockUser.setLastName("Doe");
        mockUser.setAdmin(false);
        mockUser.setPassword("encodedPassword");
        mockUser.setCreatedAt(LocalDateTime.now());
        mockUser.setUpdatedAt(LocalDateTime.now());
    }

    
    
    
    @Test
    void findById_ShouldReturnUser_WhenUserExists() {
        
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));

       
        User result = userService.findById(1L);

       
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getEmail()).isEqualTo("test@test.com");
        verify(userRepository).findById(1L);
    }

    
    
    @Test
    void findById_ShouldThrowException_WhenUserNotFound() {
        
        when(userRepository.findById(999L)).thenReturn(Optional.empty());

      
        assertThatThrownBy(() -> userService.findById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("User not found");
    }

    
    
    @Test
    void findByEmail_ShouldReturnUser_WhenUserExists() {
        // Arrange
        when(userRepository.findByEmail("test@test.com")).thenReturn(Optional.of(mockUser));

        // Act
        Optional<User> result = userService.findByEmail("test@test.com");

        // Assert
        assertThat(result).isPresent();
        assertThat(result.get().getEmail()).isEqualTo("test@test.com");
    }

    
    
    
    @Test
    void existsByEmail_ShouldReturnTrue_WhenEmailExists() {
        // Arrange
        when(userRepository.existsByEmail("test@test.com")).thenReturn(true);

        // Act
        boolean result = userService.existsByEmail("test@test.com");

        // Assert
        assertThat(result).isTrue();
    }

    
    
    
    @Test
    void delete_ShouldDeleteUser_WhenAuthorized() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userDetails);
        when(userDetails.getUsername()).thenReturn("test@test.com");
        SecurityContextHolder.setContext(securityContext);

        // Act
        userService.delete(1L);

        // Assert
        verify(userRepository).deleteById(1L);
    }

    
    
    
    @Test
    void delete_ShouldThrowUnauthorized_WhenUserNotAuthorized() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userDetails);
        when(userDetails.getUsername()).thenReturn("other@test.com");
        SecurityContextHolder.setContext(securityContext);

        // Act & Assert
        assertThatThrownBy(() -> userService.delete(1L))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("You can only delete your own account");
    }

    
    
    
    @Test
    void createUser_ShouldCreateUser_WhenEmailDoesNotExist() {
        // Arrange
        when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        // Act
        User result = userService.createUser("new@test.com", "Doe", "John", "password123", false);

        // Assert
        assertThat(result).isNotNull();
        verify(userRepository).save(any(User.class));
    }

    
    
    
    @Test
    void createUser_ShouldThrowException_WhenEmailAlreadyExists() {
        // Arrange
        when(userRepository.existsByEmail("existing@test.com")).thenReturn(true);

        // Act & Assert
        assertThatThrownBy(() -> userService.createUser("existing@test.com", "Doe", "John", "password123", false))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Email is already taken!");
    }

    
    
    
    @Test
    void isUserAdmin_ShouldReturnTrue_WhenUserIsAdmin() {
        // Arrange
        mockUser.setAdmin(true);
        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(mockUser));

        // Act
        boolean result = userService.isUserAdmin("admin@test.com");

        // Assert
        assertThat(result).isTrue();
    }

    
    
    
    @Test
    void isUserAdmin_ShouldReturnFalse_WhenUserIsNotAdmin() {
        // Arrange
        when(userRepository.findByEmail("user@test.com")).thenReturn(Optional.of(mockUser));

        // Act
        boolean result = userService.isUserAdmin("user@test.com");

        // Assert
        assertThat(result).isFalse();
    }

    
    
    
    @Test
    void isUserAdmin_ShouldReturnFalse_WhenUserNotFound() {
        // Arrange
        when(userRepository.findByEmail("unknown@test.com")).thenReturn(Optional.empty());

        // Act
        boolean result = userService.isUserAdmin("unknown@test.com");

        // Assert
        assertThat(result).isFalse();
    }
}