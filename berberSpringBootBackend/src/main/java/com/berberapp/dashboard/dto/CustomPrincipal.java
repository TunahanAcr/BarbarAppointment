package com.berberapp.dashboard.dto;

public record CustomPrincipal(
        String id, //BarberUserModeldeli _id bilgisi
        String email,
        String barberId,
        String role,
        String staffId
) {}
