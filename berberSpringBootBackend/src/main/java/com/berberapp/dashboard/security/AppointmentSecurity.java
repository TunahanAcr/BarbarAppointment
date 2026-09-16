package com.berberapp.dashboard.security;

import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.AppointmentModel;
import com.berberapp.dashboard.repository.AppointmentRepository;
import org.springframework.stereotype.Component;

// Spring boot projeyi başlatırken bu classı alır bir object üretir adını da belirlediğimiz "appointmentSecurity" yapar
// Controllerlarda bu isimle çağırırız
@Component("appointmentSecurity")
public class AppointmentSecurity {

    private final AppointmentRepository appointmentRepository;

    public AppointmentSecurity(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public boolean canAccess(String appointmentId, CustomPrincipal principal) {

        AppointmentModel appointment = appointmentRepository.findById(appointmentId).orElse(null);

        // Randevu mevcut değilse erişim verme
        if (appointment == null) {
            return false;
        }

        // Dükkan kontrolü randevu gerçekten o berberin mi
        if (!appointment.barberId().equals(principal.barberId())) {
            return false;
        }

        // Çalışan kontrolü randevu gerçekten o çalışana mı ait
        return !principal.role().equals("ROLE_STAFF") || appointment.staffId().toString().equals(principal.id());

        // Kontrolleri geçerse true dön

    }

}
