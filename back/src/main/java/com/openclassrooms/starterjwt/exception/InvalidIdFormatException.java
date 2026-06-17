package com.openclassrooms.starterjwt.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InvalidIdFormatException extends RuntimeException {
    
    public InvalidIdFormatException(String id) {
        super(String.format("Invalid ID format: '%s'. ID must be a valid number.", id));
    }
}