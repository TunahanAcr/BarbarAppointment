package com.berberapp.dashboard.utils;

import com.berberapp.dashboard.exceptions.ResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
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



    @ResponseStatus(HttpStatus.FORBIDDEN)
    @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
    public Map<String,String> handleAccessDeniedException(AccessDeniedException e) {
        Map<String,String> error = new HashMap<>();

        error.put("error", e.getMessage());
        return error;
    }



    @ResponseStatus(HttpStatus.NOT_FOUND)
    @ExceptionHandler(ResourceNotFoundException.class)
    public Map<String,String> handleResourceNotFoundException(ResourceNotFoundException e) {
        Map<String,String> error = new HashMap<>();

        error.put("error", e.getMessage());
        return error;
    }


    // Json parse ve enum hatalarını yakalar
    // Response statusu burda annotion ile belirlersek static olur ve bu hataya düşen her errorda aynı döner
    // Bu şekilde ResponseEntity kullanıp metodun içinde belirlersek aynı hataya farklı filtreler koyarak kodu dinamil ayarlayabiliriz
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String,String>> handleJsonErrors(HttpMessageNotReadableException ex) {
        // İçerideki gerçek hatayı görelim diye konsola basıyoruz
        System.out.println("Sistem Hatası (JSON/Enum):" + ex.getMessage());

        // Dışarıya sadece bu mesaj gider
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Gönderilen veri formatı hatalı veya geçersiz bir değer içeriyor"));
    }


    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String,String>> handleBusinessErrors(RuntimeException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                // Yazdığımız mesajı fırlatır
                .body(Map.of("error", ex.getMessage()));
    }



    // Öngöremediğimiz hatalar için
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR) // 500 Döner
    @ExceptionHandler(Exception.class)
    public Map<String,String> handleAllUncaughtException(Exception e) {
        Map<String,String> error = new HashMap<>();

        error.put("error", e.getMessage());
        return error;
    }
}
