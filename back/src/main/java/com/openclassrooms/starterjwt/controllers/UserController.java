package com.openclassrooms.starterjwt.controllers;

import com.openclassrooms.starterjwt.dto.UserDto;
import com.openclassrooms.starterjwt.exception.InvalidIdFormatException;
import com.openclassrooms.starterjwt.mapper.UserMapper;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.services.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/user")
public class UserController {
	
    private final UserMapper userMapper;
    private final UserService userService;

    
    
    public UserController(UserService userService,
                          UserMapper userMapper) {
        this.userMapper = userMapper;
        this.userService = userService;
    }

    
    
    @GetMapping("/{id}")
    public ResponseEntity<UserDto> findById(@PathVariable("id") String id) {
        Long userId = parseId(id);
        // Le Service gère déjà la vérification d'existence
        User user = this.userService.findById(userId);
        return ResponseEntity.ok(this.userMapper.toDto(user));
    }

    
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") String id) {
        Long userId = parseId(id);
        //  Le Service gère toutes les vérifications et la suppression
        this.userService.delete(userId);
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