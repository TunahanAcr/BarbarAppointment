// Veritabanı şemasını temsil eden record veya classlar.
package com.berberapp.dashboard.model;

import jakarta.validation.constraints.Min;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.mongodb.core.mapping.Field;

import java.util.List;

@Document(collection = "barbers") // @Document Bu nesnenin MongoDB'deki hangi koleksiyona (tabloya) ait olduğunu söyler.
public record BarberModel(
        @Id String id,

        @NotBlank String name,

        List<ServiceModel> services,

        GeoJsonPoint location,
        Address address,
        WorkingHours workingHours,
        Double rating,
        Integer reviewCount,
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

    // Springte subSchema kavramı yok her şeyi nested object olarak görür
    // ObjectId yi bilerek elle verdik ki nodejsin servicelere otomatik verdiği idleri silmesin
    public record ServiceModel(
            @Field("_id") ObjectId id,

            @NotBlank(message = "Hizmet adı boş olamaz")
            String name,

            @Min(value = 0, message = "Fiyat eksi olamaz")
            Integer price,

            String duration
    ) {}
}

