package com.berberapp.dashboard.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "barberUsers")
public record BarberUserModel(
        @Id String id,
        String firstName,
        String lastName,
        String email,
        String password,
        String barberId, // Hangi berberin sahibi
        String role, // Admin yetkisi vermek için
        java.time.Instant createdAt
) {
}
