//Sadece isteği karşılar (Trafik polisi 👮‍♂️).
package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.CheckoutRequest;
import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.AppointmentModel; // Dosya isminle aynı olmalı
import com.berberapp.dashboard.service.AppointmentService;
import org.bson.types.ObjectId;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.attribute.UserPrincipal;
import java.security.Principal;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/dashboard/appointments")
public class AppointmentController {

    public final AppointmentService appointmentService;

    public AppointmentController(AppointmentService service) {
        this.appointmentService = service;
    }


    // SADECE DÜKKAN SAHİBİNİN ERİŞEBİLECEĞİ FİNANSAL APİLER
    // Aylık kazanç
    @GetMapping("/barber/{barberId}/monthly-revenue")
    @PreAuthorize("hasRole('ROLE_OWNER')")
    public ResponseEntity<Double> getMonthlyRevenue(@PathVariable String barberId, @RequestParam int year, @RequestParam int month) {

        Double totalRevenue = appointmentService.getMonthlyRevenue(barberId, year, month);
        return ResponseEntity.ok(totalRevenue);
    }

    // O günkü kazanılan miktar ve kazanılması beklenen miktar
    @GetMapping("/barber/{barberId}/price")
    @PreAuthorize("hasRole('ROLE_OWNER')")
    public  ResponseEntity<Double> getPrices(@PathVariable String barberId, @RequestParam String status, @RequestParam String fullDate) {

        double price = appointmentService.getAllPrice(barberId, status, fullDate );

        return ResponseEntity.ok(price);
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
    public ResponseEntity<List<AppointmentModel>>  getByBarber(@AuthenticationPrincipal CustomPrincipal principal) {
        List<AppointmentModel> appointments = appointmentService.getByBarber(principal);

        if (appointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(appointments);
    }



    // Onay bekleyen randevular
    @GetMapping("/barber/{barberId}/pending")
    public ResponseEntity<List<AppointmentModel>> getPendingAppointments(@AuthenticationPrincipal CustomPrincipal principal) {
        List<AppointmentModel> activeAppointments = appointmentService.getPendingAppointments(principal);

        if (activeAppointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(activeAppointments);
    }



    public static class helperClass {
        public String status;
        public Boolean isActive;
    }



    // Randevu onaylama/reddetme
    @PatchMapping("/{appointmentId}")
    @PreAuthorize("@appointmentSecurity.canAccess(#appointmentId, #principal)")
    public ResponseEntity<AppointmentModel> updateAppointmentStatus(@AuthenticationPrincipal CustomPrincipal principal,@PathVariable String appointmentId, @RequestBody helperClass box) {
        AppointmentModel updatedAppointment = appointmentService.updateAppointmentStatus(appointmentId, box.status, box.isActive, principal);

        return ResponseEntity.ok(updatedAppointment);
        }


    @PatchMapping("/{appointmentId}/checkout")
    @PreAuthorize("@appointmentSecurity.canAccess(#appointmentId, #principal)")
    public ResponseEntity<?> checkoutAppointment(
            @PathVariable String appointmentId,
            @RequestBody CheckoutRequest checkoutRequest,
            @AuthenticationPrincipal CustomPrincipal principal
            ) {
        AppointmentModel completed = appointmentService.checkoutAppointment(appointmentId, principal, checkoutRequest);

        return ResponseEntity.ok().body(
                Map.of(
                        "success", true,
                        "message", "Adisyon başarıyla kapatıldı",
                        "data", completed
                )
        );
    }

    // Tekil randevu getirme adisyon sayfası için
    @GetMapping("/{appointmentId}")
    @PreAuthorize("@appointmentSecurity.canAccess(#appointmentId, #principal)")
    public ResponseEntity<AppointmentModel> getAppointmentById(
            @PathVariable String appointmentId,
            @AuthenticationPrincipal CustomPrincipal principal
    ) {
        AppointmentModel appointment = appointmentService.getAppointmentById(appointmentId, principal);
        return ResponseEntity.ok(appointment);
    }





    @GetMapping("/barber/{barberId}/daily")
    public ResponseEntity<List<AppointmentModel>> getDailyAppointments(@AuthenticationPrincipal CustomPrincipal principal, @RequestParam String fullDate) {
        List<AppointmentModel> dailyAppointments = appointmentService.getDailyAppointments(principal, fullDate);

        if (dailyAppointments.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(dailyAppointments);
    }






    // Randevu iptal ve iade işlemi
    @PostMapping("/{id}/cancel")
    // appointmentSecurty classımdaki canAccess metoduna bu 2 argumentı gönder ve ön güvenlik kontrolünü yap
    @PreAuthorize("@appointmentSecurity.canAccess(#appointmentId, #principal)")
    public ResponseEntity<?> cancelAppointment(@PathVariable String appointmentId, @AuthenticationPrincipal CustomPrincipal principal) {

        appointmentService.cancelAndRefundAppointment(appointmentId, principal);

        return ResponseEntity.ok().body("Randevu iptal edildi ve iade tetiklendi");
    }
}