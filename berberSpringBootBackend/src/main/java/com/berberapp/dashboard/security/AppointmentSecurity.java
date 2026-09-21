package com.berberapp.dashboard.security;

import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.AppointmentModel;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.repository.AppointmentRepository;
import com.berberapp.dashboard.repository.StaffRepository;
import org.springframework.stereotype.Component;

// Spring boot projeyi başlatırken bu classı alır bir object üretir adını da belirlediğimiz "appointmentSecurity" yapar
// Controllerlarda bu isimle çağırırız
@Component("appointmentSecurity")
public class AppointmentSecurity {

    private final AppointmentRepository appointmentRepository;

    public AppointmentSecurity(AppointmentRepository appointmentRepository, StaffRepository staffRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public boolean canAccess(String appointmentId, CustomPrincipal principal) {

        AppointmentModel appointment = appointmentRepository.findById(appointmentId).orElse(null);

        // Randevu mevcut değilse erişim verme
        if (appointment == null) {
            System.out.println("RANDEVU BULUNAMADI");
            return false;
        }

        System.out.println("RANDEVU BULUNDU:" + appointment);


        // Dükkan kontrolü randevu gerçekten o berberin mi
        if (!appointment.barberId().equals(principal.barberId())) {
            System.out.println("RANDEVU BULUNDU AMA DÜKKAN UYUŞMADI");
            return false;
        }

        System.out.println("RANDEVU BULUNDU DÜKKAN UYUŞTU");
        System.out.println(appointment.staffId().toString());
        System.out.println(principal.staffId());


        // Çalışan kontrolü randevu gerçekten o çalışana mı ait
        if (principal.role().equals("ROLE_STAFF")) {

            // Appointmentın staffId si ile çalışanın id sini tokenden gelen staffId kıyaslayıp eşleşiyorsa true dönüyoruz
            return String.valueOf(appointment.staffId()).equals(principal.staffId());
        }

        // Patronsa direkt true dönüyoruz
        return true;
    }

}
