package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.repository.TeacherRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
public class TeacherService {
	
	
    private final TeacherRepository teacherRepository;

    
    
    public TeacherService(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
    }

    
    
    
    /**
     * Récupère tous les enseignants
     */
    public List<Teacher> findAll() {
        log.debug("Finding all teachers");
        return this.teacherRepository.findAll();
    }

    
    
    
    
    /**
     *  Récupère un enseignant avec vérification d'existence
     */
    public Teacher findById(Long id) {
        log.debug("Finding teacher by id: {}", id);
        return this.teacherRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Teacher not found with id: {}", id);
                    return new ResourceNotFoundException("Teacher", id);
                });
    }

    
    
    
    
    /**
     * Vérifie si un enseignant existe
     */
    public boolean existsById(Long id) {
        return this.teacherRepository.existsById(id);
    }
}