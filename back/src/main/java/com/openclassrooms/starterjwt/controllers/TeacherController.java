package com.openclassrooms.starterjwt.controllers;

import com.openclassrooms.starterjwt.dto.TeacherDto;
import com.openclassrooms.starterjwt.exception.InvalidIdFormatException;
import com.openclassrooms.starterjwt.mapper.TeacherMapper;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.services.TeacherService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/teacher")
public class TeacherController {
	
    private final TeacherMapper teacherMapper;
    private final TeacherService teacherService;
    
    

    public TeacherController(TeacherService teacherService,
                             TeacherMapper teacherMapper) {
        this.teacherMapper = teacherMapper;
        this.teacherService = teacherService;
    }

    
    
    @GetMapping("/{id}")
    public ResponseEntity<TeacherDto> findById(@PathVariable("id") String id) {
        Long teacherId = parseId(id);
        //  Le Service gère déjà la vérification d'existence
        Teacher teacher = this.teacherService.findById(teacherId);
        return ResponseEntity.ok(this.teacherMapper.toDto(teacher));
    }

    
    
    @GetMapping
    public ResponseEntity<List<TeacherDto>> findAll() {
        List<Teacher> teachers = this.teacherService.findAll();
        return ResponseEntity.ok(this.teacherMapper.toDto(teachers));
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