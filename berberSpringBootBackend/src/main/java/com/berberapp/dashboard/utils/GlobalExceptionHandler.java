package com.berberapp.dashboard.utils;

import org.springframework.http.HttpStatus;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

// Tüm controllerdaki hataları bu annotion yakalar
@RestControllerAdvice
public class GlobalExceptionHandler {

    // Eğer programda bir MethodArgumentNotValidException hatası çıkarsa bu metodu çalıştır ve status codeunu 400 yap
    // Status codeunu biz ayarlıyoruz
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Map<String, String> handleValidationExceptions(MethodArgumentNotValidException e) {
        Map<String, String> errors = new HashMap<>();

        e.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName,errorMessage);
        });

        return errors;

        // { bu formatta error responseu döner
        //    "title": "Açıklama 3 ile 50 karakter arasında olmalıdır.",
        //    "price": "Gider tutarı en az 1 TL olmalıdır!"
        //}
    }
}
