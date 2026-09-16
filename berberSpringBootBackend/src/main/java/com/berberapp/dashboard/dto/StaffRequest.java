package com.berberapp.dashboard.dto;

public record StaffRequest (
        String firstName,
        String lastName,
        String imageUrl,
        String email,
        String password
) {}
