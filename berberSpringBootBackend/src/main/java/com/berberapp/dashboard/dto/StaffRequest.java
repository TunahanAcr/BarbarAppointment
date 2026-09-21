package com.berberapp.dashboard.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StaffRequest (
        @NotBlank(message = "İsim alanı boş bırakılamaz")
        String firstName,

        @NotBlank(message = "Soyisim boş bırakılamaz")
        String lastName,

        String imageUrl,

        @NotBlank(message = "Email boş bırakılamaz")
        @Email(message = "Lütfen geçerli bir email girin")
        String email,

        @NotBlank(message = "Parola boş bırakılamaz")
        @Size(min = 6, max = 25, message = "Parola 6-25 karakter arasında olmalıdır")
        String password
) {}
