package com.berberapp.dashboard.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

    @Document(collection = "staffs")
    public record StaffModel (
        @Id String id,

        String authUserId, // YENİ EKLENEN KÖPRÜ ALANI

        // Hangi berberin çalışanı
        String barberId,
        String firstName,
        String lastName,

        // Pp si için
        String imageUrl,

        Double rating,
        Integer reviewCount,

        // Çalışan izne ayrıldıysa false yaparız bunu
        Boolean isActive,

        Boolean isDeleted,

        String email
    ) {
        public StaffModel{
            // Default değerleri
            if (rating == null) rating = 0.0;
            if (reviewCount == null)  reviewCount = 0;
            if (isActive == null)  isActive = true;
            if (isDeleted == null) isDeleted = false;
        }

        public StaffModel withDeleted(Boolean newDeleted) {
            return new StaffModel(
                    this.id,
                    this.authUserId,
                    this.barberId,
                    this.firstName,
                    this.lastName,
                    this.imageUrl,
                    this.rating,
                    this.reviewCount,
                    false, // Silindiyse aktiflik durumunu otomatik false yapıyoruz
                    newDeleted,
                    this.email
            );
        }

        public StaffModel withActive(Boolean newActive) {
            return new StaffModel(
                    this.id,
                    this.authUserId,
                    this.barberId,
                    this.firstName,
                    this.lastName,
                    this.imageUrl,
                    this.rating,
                    this.reviewCount,
                    newActive, // Toggle
                    this.isDeleted,
                    this.email
            );
        }
    }
