package com.openclassrooms.starterjwt.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.openclassrooms.starterjwt.dto.SessionDto;
import com.openclassrooms.starterjwt.mapper.SessionMapper;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.services.SessionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Date;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SessionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private SessionService sessionService;

    @MockBean
    private SessionMapper sessionMapper;

    
    
    @Test
    @WithMockUser
    void findAll_ShouldReturnAllSessions() throws Exception {
        Session session1 = new Session();
        session1.setId(1L);
        session1.setName("Yoga Class");

        Session session2 = new Session();
        session2.setId(2L);
        session2.setName("Meditation Class");

        List<Session> sessions = Arrays.asList(session1, session2);

        SessionDto dto1 = new SessionDto();
        dto1.setId(1L);
        dto1.setName("Yoga Class");

        SessionDto dto2 = new SessionDto();
        dto2.setId(2L);
        dto2.setName("Meditation Class");

        when(sessionService.findAll()).thenReturn(sessions);
        when(sessionMapper.toDto(sessions)).thenReturn(Arrays.asList(dto1, dto2));

        mockMvc.perform(get("/api/session")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].name").value("Yoga Class"));
    }

    
    
    
    @Test
    @WithMockUser
    void findById_ShouldReturnSession_WhenSessionExists() throws Exception {
        Session session = new Session();
        session.setId(1L);
        session.setName("Yoga Class");
        session.setDescription("Morning yoga session");
        session.setDate(new Date());

        SessionDto dto = new SessionDto();
        dto.setId(1L);
        dto.setName("Yoga Class");
        dto.setDescription("Morning yoga session");

        when(sessionService.getById(1L)).thenReturn(session);
        when(sessionMapper.toDto(session)).thenReturn(dto);

        mockMvc.perform(get("/api/session/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Yoga Class"));
    }

    
    
    
    @Test
    @WithMockUser(roles = "ADMIN")
    void create_ShouldCreateSession() throws Exception {
        SessionDto inputDto = new SessionDto();
        inputDto.setName("New Yoga Class");
        inputDto.setDescription("New yoga session");
        inputDto.setDate(new Date());
        inputDto.setTeacher_id(1L);

        Session session = new Session();
        session.setName("New Yoga Class");

        SessionDto outputDto = new SessionDto();
        outputDto.setId(1L);
        outputDto.setName("New Yoga Class");

        when(sessionMapper.toEntity(inputDto)).thenReturn(session);
        when(sessionService.create(session)).thenReturn(session);
        when(sessionMapper.toDto(session)).thenReturn(outputDto);

        mockMvc.perform(post("/api/session")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(inputDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("New Yoga Class"));
    }

    
    
    
    @Test
    @WithMockUser(roles = "ADMIN")
    void update_ShouldUpdateSession() throws Exception {
        SessionDto inputDto = new SessionDto();
        inputDto.setName("Updated Yoga Class");

        Session session = new Session();
        session.setId(1L);
        session.setName("Updated Yoga Class");

        SessionDto outputDto = new SessionDto();
        outputDto.setId(1L);
        outputDto.setName("Updated Yoga Class");

        when(sessionMapper.toEntity(inputDto)).thenReturn(session);
        when(sessionService.update(1L, session)).thenReturn(session);
        when(sessionMapper.toDto(session)).thenReturn(outputDto);

        mockMvc.perform(put("/api/session/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(inputDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Updated Yoga Class"));
    }

    
    
    
    @Test
    @WithMockUser(roles = "ADMIN")
    void delete_ShouldDeleteSession() throws Exception {
        doNothing().when(sessionService).delete(1L);

        mockMvc.perform(delete("/api/session/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    
    
    @Test
    @WithMockUser
    void participate_ShouldAddUserToSession() throws Exception {
        doNothing().when(sessionService).participate(1L, 2L);

        mockMvc.perform(post("/api/session/1/participate/2")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    
    
    @Test
    @WithMockUser
    void noLongerParticipate_ShouldRemoveUserFromSession() throws Exception {
        doNothing().when(sessionService).noLongerParticipate(1L, 2L);

        mockMvc.perform(delete("/api/session/1/participate/2")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }
}