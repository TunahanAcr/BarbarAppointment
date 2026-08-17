//Sadece isteği karşılar (Trafik polisi 👮‍♂️).
package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.CheckoutRequest;
import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.AppointmentModel; // Dosya isminle aynı olmalı
import com.berberapp.dashboard.service.AppointmentService;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.attribute.UserPrincipal;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/dashboard/appointments")
public class AppointmentController {

    public final AppointmentService appointmentService;

    public AppointmentController(AppointmentService service) {
        this.appointmentService = service;
    }

    // Test amaçlı ilerde silersin
    // GET /api/dashboard/appointments
    @GetMapping
    public ResponseEntity<List<AppointmentModel>> getAllAppointments(){
        List<AppointmentModel> appointments = appointmentService.getAllAppointments();

        if (appointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(appointments);
    }



    // Id si gönderilen berbere ait olan bütün randevular zaman farketmeksizin
    // GET /api/dashboard/appointments/barber/{barberId}
    @GetMapping("/barber/{barberId}")
    public ResponseEntity<List<AppointmentModel>>  getByBarber(@PathVariable String barberId) {
        List<AppointmentModel> appointments = appointmentService.getByBarber(barberId);

        if (appointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(appointments);
    }



    // Onay bekleyen randevular
    @GetMapping("/barber/{barberId}/pending")
    public ResponseEntity<List<AppointmentModel>> getPendingAppointments(@PathVariable String barberId) {
        List<AppointmentModel> activeAppointments = appointmentService.getPendingAppointments(barberId);

        if (activeAppointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(activeAppointments);
    }



    public static class helperClass {
        public String status;
        public Boolean isActive;
    }



    // GÜVENLİK SORUNU VAR BAK SONRA IDOR VAR
    // Randevu onaylama/reddetme
    @PatchMapping("/{appointmentId}")
    public ResponseEntity<AppointmentModel> updateAppointmentStatus(@PathVariable String appointmentId, @RequestBody helperClass box) {
        AppointmentModel updatedAppointment = appointmentService.updateAppointmentStatus(appointmentId, box.status, box.isActive);

        return ResponseEntity.ok(updatedAppointment);
        }


    @PatchMapping("/{appointmentId}/checkout")
    public ResponseEntity<?> checkoutAppointment(
            @PathVariable String appointmentId,
            @RequestBody CheckoutRequest checkoutRequest,
            @AuthenticationPrincipal CustomPrincipal principal
            ) {
        AppointmentModel completed = appointmentService.checkoutAppointment(appointmentId, principal.barberId(), checkoutRequest);

        return ResponseEntity.ok().body(
                Map.of(
                        "success", true,
                        "message", "Adisyon başarıyla kapatıldı",
                        "data", completed
                )
        );
    }

    // Tekil randevu getirme adisyon sayfası için
    @GetMapping("/{id}")
    public ResponseEntity<AppointmentModel> getAppointmentById(
            @PathVariable String id,
            @AuthenticationPrincipal CustomPrincipal principal
    ) {
        AppointmentModel appointment = appointmentService.getAppointmentById(id, principal.barberId());
        return ResponseEntity.ok(appointment);
    }



    // O günkü kazanılan miktar ve kazanılması beklenen miktar
    @GetMapping("/barber/{barberId}/price")
    public  ResponseEntity<Double> getPrices(@PathVariable String barberId, @RequestParam String status, @RequestParam String fullDate) {

        double price = appointmentService.getAllPrice(barberId, status, fullDate );

        return ResponseEntity.ok(price);
    }



    @GetMapping("/barber/{barberId}/daily")
    public ResponseEntity<List<AppointmentModel>> getDailyAppointments(@PathVariable String barberId, @RequestParam String fullDate) {
        List<AppointmentModel> dailyAppointments = appointmentService.getDailyAppointments(new ObjectId(barberId), fullDate);

        if (dailyAppointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(dailyAppointments);
    }



    @GetMapping("/barber/{barberId}/monthly-revenue")
    public ResponseEntity<Double> getMonthlyRevenue(@PathVariable String barberId, @RequestParam int year, @RequestParam int month) {

        Double totalRevenue = appointmentService.getMonthlyRevenue(barberId, year, month);
        return ResponseEntity.ok(totalRevenue);
    }


    // Randevu iptal ve iade işlemi
    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable String id) {
        appointmentService.cancelAndRefundAppointment(id);
        return ResponseEntity.ok().body("Randevu iptal edildi ve iade tetiklendi");
    }
}