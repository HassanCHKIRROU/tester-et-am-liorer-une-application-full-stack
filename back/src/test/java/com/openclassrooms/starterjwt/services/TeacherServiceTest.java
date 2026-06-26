package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.ResourceNotFoundException;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.repository.TeacherRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TeacherServiceTest {

    @Mock
    private TeacherRepository teacherRepository;

    @InjectMocks
    private TeacherService teacherService;

    private Teacher mockTeacher1;
    private Teacher mockTeacher2;

    @BeforeEach
    void setUp() {
        mockTeacher1 = new Teacher();
        mockTeacher1.setId(1L);
        mockTeacher1.setFirstName("Jane");
        mockTeacher1.setLastName("Smith");
        mockTeacher1.setCreatedAt(LocalDateTime.now());
        mockTeacher1.setUpdatedAt(LocalDateTime.now());

        mockTeacher2 = new Teacher();
        mockTeacher2.setId(2L);
        mockTeacher2.setFirstName("John");
        mockTeacher2.setLastName("Doe");
        mockTeacher2.setCreatedAt(LocalDateTime.now());
        mockTeacher2.setUpdatedAt(LocalDateTime.now());
    }

    
    
    
    @Test
    void findAll_ShouldReturnAllTeachers() {
        
        List<Teacher> teachers = Arrays.asList(mockTeacher1, mockTeacher2);
        when(teacherRepository.findAll()).thenReturn(teachers);

     
        List<Teacher> result = teacherService.findAll();

        
        assertThat(result).hasSize(2);
        assertThat(result).containsExactly(mockTeacher1, mockTeacher2);
        verify(teacherRepository).findAll();
    }

    
    
    
    @Test
    void findById_ShouldReturnTeacher_WhenTeacherExists() {
      
        when(teacherRepository.findById(1L)).thenReturn(Optional.of(mockTeacher1));

        
        Teacher result = teacherService.findById(1L);

     
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getFirstName()).isEqualTo("Jane");
        verify(teacherRepository).findById(1L);
    }

    
    
    
    @Test
    void findById_ShouldThrowException_WhenTeacherNotFound() {
        
        when(teacherRepository.findById(999L)).thenReturn(Optional.empty());

       
        assertThatThrownBy(() -> teacherService.findById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Teacher not found");
    }

    
    
    
    @Test
    void existsById_ShouldReturnTrue_WhenTeacherExists() {
     
        when(teacherRepository.existsById(1L)).thenReturn(true);

    
        boolean result = teacherService.existsById(1L);

        
        assertThat(result).isTrue();
    }

    
    
    
    @Test
    void existsById_ShouldReturnFalse_WhenTeacherDoesNotExist() {
        
        when(teacherRepository.existsById(999L)).thenReturn(false);

        
        boolean result = teacherService.existsById(999L);

        
        assertThat(result).isFalse();
    }
}