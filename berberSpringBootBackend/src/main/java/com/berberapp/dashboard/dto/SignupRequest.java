package com.berberapp.dashboard.dto;

// SignUp isteği için DTO
public record SignupRequest(
        String firstName,
        String lastName,
        String email,
        String password,
        String inviteCode // Kullanıcı barberId yi değil ona verdiğimiz inviteCode unu girecek
) {}
