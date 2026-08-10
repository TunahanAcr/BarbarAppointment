package com.berberapp.dashboard.dto;

public record CustomPrincipal(
        String email,
        String barberId,
        String role
) {}
