package com.berberapp.dashboard.model;

import com.berberapp.dashboard.dto.CheckoutRequest;
import com.berberapp.dashboard.model.enums.AppointmentStatus;
import org.bson.types.ObjectId;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.time.LocalDateTime;
import java.util.List;
import java.time.Instant;

@Document(collection = "appointments") // MongoDB Compass'taki isimle birebir aynı olmalı!


public record AppointmentModel(
        @Id /* _id alanını temsil ediyor*/ String id,

        @Field(targetType = FieldType.OBJECT_ID)
        String barberId,    // Db de objectid java da String kolaylık açısından

        String barberName,
        ObjectId staffId,
        String staffName,
        String date,
        String time,
        String fullDate,
        List<BookedServices> services,
        Integer totalPrice, // DB'de Int32 görünüyor, Integer daha iyi olur
        String userName,
        ObjectId userId,      // DB'de ObjectId ama String olarak okunabilir
        AppointmentStatus status,
        String bookingPaymentMethod,
        Integer onlinePaidAmount,
        CheckoutDetails checkoutDetails,
        Boolean isActive,
        java.time.Instant createdAt

        ) {
    // Compact Constructor: Default değer atamak için kullanılır
    public AppointmentModel {
        if (status == null) {
            status = AppointmentStatus.pending;
        }

        if (isActive == null) {
            isActive = true ;
        }

        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public record CheckoutDetails(
            Double originalTotal,
            Double finalTotal,
            List<CheckoutRequest.ExtraItem> extras,
            String paymentMethod,
            LocalDateTime completedAt
    ){}

    // Burda direkt BarberModel.Service kullanmadık çünkü direkt ona bağlarsak ilerde service içine randevuda gerekli
    // olmayan ekstra fieldlar falan koyarsak gözükmesin diye
    public record BookedServices(
            @Field("_id") ObjectId id,
            String name,
            Integer price,
            String duration
    ) {}

    // Bu metot, mevcut randevunun birebir aynısını alıp,
    // sadece status kısmına yeni değeri koyarak yepyeni bir kopya (record) üretir.
    public AppointmentModel withStatusandisActive(AppointmentStatus newStatus, Boolean newisActive) {
        return new AppointmentModel(
                this.id(),
                this.barberId(),
                this.barberName(),
                this.staffId(),
                this.staffName(),
                this.date(),
                this.time(),
                this.fullDate(),
                this.services(),
                this.totalPrice(),
                this.userName(),
                this.userId(),
                newStatus, // burası değişiyor!
                this.bookingPaymentMethod(),
                this.onlinePaidAmount(),
                this.checkoutDetails(),
                newisActive, // Burası değişiyor
                this.createdAt()
                );
    }

    public AppointmentModel withCheckoutDetailsAndStatus(CheckoutDetails newCheckoutDetail, AppointmentStatus newStatus, Boolean newIsActive) {
        return new AppointmentModel(
                this.id(),
                this.barberId(),
                this.barberName(),
                this.staffId(),
                this.staffName(),
                this.date(),
                this.time(),
                this.fullDate(),
                this.services(),
                this.totalPrice(),
                this.userName(),
                this.userId(),
                newStatus,
                this.bookingPaymentMethod(),
                this.onlinePaidAmount(),
                newCheckoutDetail,
                newIsActive,
                this.createdAt()
        );
    }
}