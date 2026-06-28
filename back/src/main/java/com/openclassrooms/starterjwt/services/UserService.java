package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.exception.UnauthorizedException;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;
import java.util.Optional;

@Slf4j
@Service
public class UserService {
	
	
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    
    
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    
    
    
    /**
     * Supprime un utilisateur par son ID
     * Vérifie que l'utilisateur existe avant de supprimer
     * Vérifie que l'utilisateur connecté est bien celui qui supprime
     */
    @Transactional
    public void delete(Long id) {
        log.debug("Attempting to delete user with id: {}", id);
        
        //Vérification de l'existence
        User user = this.userRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("User not found with id: {}", id);
                    return new ResourceNotFoundException("User", id);
                });

        //Vérification de l'autorisation
        UserDetails userDetails = (UserDetails) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        if (!Objects.equals(userDetails.getUsername(), user.getEmail())) {
            log.warn("User {} attempted to delete user {}", userDetails.getUsername(), id);
            throw new UnauthorizedException("You can only delete your own account");
        }

        //  Suppression
        this.userRepository.deleteById(id);
        log.info("User deleted successfully: {}", user.getEmail());
    }

    
    
    
    
    
    /**
     * Récupère un utilisateur par son ID
     * Lance une exception si l'utilisateur n'existe pas
     */
    public User findById(Long id) {
        log.debug("Finding user by id: {}", id);
        return this.userRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("User not found with id: {}", id);
                    return new ResourceNotFoundException("User", id);
                });
    }

    
    
    
    
    /**
     * Récupère un utilisateur par son email
     * @return Optional contenant l'utilisateur ou vide
     */
    public Optional<User> findByEmail(String email) {
        log.debug("Finding user by email: {}", email);
        return this.userRepository.findByEmail(email);
    }

    
    
    
    /**
     * Vérifie si un email existe déjà
     */
    public boolean existsByEmail(String email) {
        log.debug("Checking if email exists: {}", email);
        return this.userRepository.existsByEmail(email);
    }

    
    
    
    
    /**
     * Sauvegarde un utilisateur
     */
    @Transactional
    public User save(User user) {
        log.debug("Saving user: {}", user.getEmail());
        return this.userRepository.save(user);
    }

    
    
    
    
    /**
     * Crée un nouvel utilisateur avec vérification
     * @param email Email de l'utilisateur
     * @param lastName Nom de famille
     * @param firstName Prénom
     * @param password Mot de passe (non encodé)
     * @param admin Si l'utilisateur est admin
     * @return L'utilisateur créé
     * @throws BadRequestException Si l'email existe déjà
     */
    @Transactional
    public User createUser(String email, String lastName, String firstName, String password, boolean admin) {
        log.info("Creating new user with email: {}", email);
        
        // 1️- Vérification de l'unicité de l'email
        if (this.userRepository.existsByEmail(email)) {
            log.warn("Registration failed - Email already taken: {}", email);
            throw new BadRequestException("Email is already taken!");
        }

        // 2️- Encodage du mot de passe
        String encodedPassword = passwordEncoder.encode(password);

        // 3️- Création de l'utilisateur
        User user = new User(email, lastName, firstName, encodedPassword, admin);
        
        // 4️-Sauvegarde
        User savedUser = this.userRepository.save(user);
        log.info("User created successfully: {}", savedUser.getEmail());
        
        return savedUser;
    }

    
    
    
    
    
    /**
     *  Récupère le statut admin d'un utilisateur
     * @param email Email de l'utilisateur
     * @return true si l'utilisateur est admin, false sinon
     */
    public boolean isUserAdmin(String email) {
        log.debug("Checking if user is admin: {}", email);
        return this.userRepository.findByEmail(email)
                .map(User::isAdmin)
                .orElse(false);
    }

    
    
    
    
    
    /**
     *  Vérifie si l'utilisateur connecté peut supprimer un compte
     * @param userId L'ID de l'utilisateur à supprimer
     * @throws UnauthorizedException Si non autorisé
     */
    public void validateDeleteAuthorization(Long userId) {
        User user = this.findById(userId);
        
        UserDetails userDetails = (UserDetails) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        if (!Objects.equals(userDetails.getUsername(), user.getEmail())) {
            log.warn("User {} attempted to delete user {}", userDetails.getUsername(), userId);
            throw new UnauthorizedException("You can only delete your own account");
        }
    }
}