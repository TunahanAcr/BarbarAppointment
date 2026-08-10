// Veritabanı şemasını temsil eden record veya classlar.
package com.berberapp.dashboard.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;

@Document(collection = "barbers") // @Document Bu nesnenin MongoDB'deki hangi koleksiyona (tabloya) ait olduğunu söyler.
public record BarberModel(
        @Id String id,

        @NotBlank String name,

        GeoJsonPoint location,
        Address address,
        WorkingHours workingHours,
        Double rating,
        String image,
        String inviteCode, // Bu invite code ile userlar ile dükkanlarını eşleyeceğim
        boolean claimed // Bu berber daha önceden bir userla eşleşmiş mi kontrolü
) {
    public record Address(
            String city,
            String district,
            String fullAddress
    ){}

    public record WorkingHours(
            String open,
            String close
    ){}
}

