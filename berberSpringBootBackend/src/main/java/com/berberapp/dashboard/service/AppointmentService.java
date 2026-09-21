package com.berberapp.dashboard.service;

import com.berberapp.dashboard.dto.CheckoutRequest;
import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.exceptions.ResourceNotFoundException;
import com.berberapp.dashboard.model.AppointmentModel;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.model.enums.AppointmentStatus;
import com.berberapp.dashboard.repository.AppointmentRepository;
import com.berberapp.dashboard.repository.StaffRepository;
import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.client.RestTemplate;


import org.springframework.http.HttpHeaders;
import java.time.*;
import java.util.List;
import java.util.Optional;

@Service
public class AppointmentService { // Burda class tanımladık çünkü kendi business logic imizi yazıyoruz
    private final AppointmentRepository appointmentRepository;
    private final RestTemplate restTemplate;
    private final StaffRepository staffRepository;

    // Spring hafızasındaki timeout ayarlı rest objesini buraya enjekte edecek
    public AppointmentService(AppointmentRepository repository, RestTemplate restTemplate, StaffRepository staffRepository) {
        this.appointmentRepository = repository;
        this.restTemplate = restTemplate;
        this.staffRepository = staffRepository;
    }

    @Value("${nodejs.backend.url}")
    private String nodeJsUrl;

    @Value("${internal.api.key}")
    private String internalApiKey;


    // Test amaçlı önemsizx
    public List<AppointmentModel> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    private AppointmentModel getAppointmentByIdOrThrow(String appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Randevu bulunamadı."));
    }

    private StaffModel getStaffByIdOrThrow(String principalId) {
        System.out.println("Gelen staffıd:");
        System.out.println(principalId);
        return staffRepository.findByAuthUserId(principalId)
                .orElseThrow(() -> new RuntimeException("Çalışan bulunamadı"));
    }



    public List<AppointmentModel> getByBarber(CustomPrincipal principal) {
        if (principal.role().equals("ROLE_OWNER")) {
            // Patron her randevuyu görsün
            return appointmentRepository.findByBarberId(new ObjectId(principal.barberId()));
        } else {
            // Önce kullanıcının giriş yaptığı ve barberusermodelda bulunan id bilgisi ile staffmodeldeki bilgilerini buluyoruz
            StaffModel myProfile = getStaffByIdOrThrow(principal.id());

            return appointmentRepository.findByBarberIdAndStaffId(new ObjectId(principal.barberId()), myProfile.id());
        }
    }



    public List<AppointmentModel> getPendingAppointments(CustomPrincipal principal) {

        if (principal.role().equals("ROLE_OWNER")) {
            return appointmentRepository.findByBarberIdAndStatus(new ObjectId(principal.barberId()), "pending");
        } else {
            StaffModel myProfile = getStaffByIdOrThrow(principal.id());

            return appointmentRepository.findByBarberIdAndStaffIdAndStatus(new ObjectId(principal.barberId()), myProfile.id(), "pending");
        }
    }


    // Randevu onaylama veya iptal etme
    public AppointmentModel updateAppointmentStatus(String appointmentId, AppointmentStatus newStatus, Boolean isActive, CustomPrincipal principal) {

        AppointmentModel appointment = getAppointmentByIdOrThrow(appointmentId);

        // 1. Rol Bazlı Yetki Kontrolü
        if (newStatus == AppointmentStatus.completed) {
            if (!principal.role().equals("ROLE_STAFF") && !principal.role().equals("ROLE_OWNER")) {
                throw new RuntimeException("Sadece çalışanlar veya patronlar randevuyu tamamlayabilir.");
            }
        }

        // Appointmentın mevcut status durumuna bakarak hangi yeni statusleri alabileceğini kontrol ediyoruz
        switch (appointment.status()) {
            case pending:
                if (newStatus != AppointmentStatus.approved && newStatus != AppointmentStatus.cancelled) {
                    throw new RuntimeException("Bekleyen randevu sadece iptal edilebilir veya onaylanabilir");
                }
                break;

            case approved:
                if (newStatus != AppointmentStatus.completed && newStatus != AppointmentStatus.cancelled) {
                    throw new RuntimeException("Onaylanmış randevu sadece tamamlanabilir veya iptal edilebilir");
                }
                break;

            case completed:
            case cancelled:
                throw new RuntimeException("Tamamlanmış veya iptal edilmiş randevular değiştirilemez");
        }

        // Bütün kontrolleri geçerse status bilgisini alıp db ye yazıyoruz
        AppointmentModel newAppointment = appointment.withStatusandisActive(newStatus, isActive );

        return appointmentRepository.save(newAppointment);
    }


    // Günlük geliri hesaplamak için appointmentların priceını dön
    // Buraya zaten sadece owner erişebildiği için içine özel bir kontrol eklemedim
    public double getAllPrice(CustomPrincipal principal, String status, String fullDate) {

        if (principal.role().equals("ROLE_OWNER")) {

            Double totalDailyRevenue = appointmentRepository.calculateDailyRevenue(principal.barberId(), status, fullDate);
            return totalDailyRevenue != null ? totalDailyRevenue : 0.0;
        } else {
            System.out.println("Else bloğuna düştü");
            StaffModel myProfile = getStaffByIdOrThrow(principal.id());

            Double total = appointmentRepository.calculateDailiyRevenueByBarberAndStaffAndStatusAndDate(
                    new ObjectId(principal.barberId()),
                    new ObjectId(myProfile.id()),
                    status,
                    fullDate);

            System.out.println("Hesaplanan total:" + total);


            return total != null ? total : 0.0;
        }


    }


    // O günün bütün randevularını çek
    public List<AppointmentModel> getDailyAppointments(CustomPrincipal principal, String fullDate) {

        // Burası data scoping olduğu için business rule dur securtiy işlemi değildir o yüzden servicete kalır
        if (principal.role().equals("ROLE_OWNER")) {
            // Berber sahinbine o günün bütün randevularını dön
            return appointmentRepository.findByBarberIdAndFullDate(new ObjectId(principal.barberId()), fullDate);
        } else {
            StaffModel myProfile = getStaffByIdOrThrow(principal.id());

            System.out.println("Kullanıcının rolü ve bilgileri:" + principal);
            System.out.println("Kullanıcının dbde staff repodan gelen bilgileri:" + myProfile);


            // Berber çalışanı sadece kendine gelen randevuları görsün
            List<AppointmentModel> response = appointmentRepository.findByBarberIdAndStaffIdAndFullDate(new ObjectId(principal.barberId()), new ObjectId(myProfile.id()), fullDate);
            System.out.println("Dönecek randevular:" + response);

            return response;
        }
    }


    // Buraya zaten sadece owner erişebildiği için içine özel bir kontrol eklemedim
    // Aylık geliri çek
    public Double getMonthlyRevenue (String barberId, int year, int month) {

        YearMonth yearMonth = YearMonth.of(year, month);

        String startFullDate = String.format("%04d-%02d-01", year, month);
        String endFullDate = String.format("%04d-%02d-%02d", year, month, yearMonth.lengthOfMonth());

        Double totalRevenue = appointmentRepository.calculateTotalRevenue(barberId, "completed" , startFullDate, endFullDate);

        return totalRevenue != null ? totalRevenue : 0.0;
    }



    public AppointmentModel getAppointmentById(String appointmentId,CustomPrincipal principal) {

        return getAppointmentByIdOrThrow(appointmentId);
    }


    // Adisyon girip randevuyu bitir
    public AppointmentModel checkoutAppointment(String appointmentId, CustomPrincipal principal, CheckoutRequest request) {
        // Randevuyu bul
        AppointmentModel appointment = getAppointmentByIdOrThrow(appointmentId);

        // Stete kontrolü
        if ("completed".equals(appointment.status()) || "cancelled".equals(appointment.status())) {
            throw  new RuntimeException("Bu randevu zaten kapatılmış veya iptal edilmiş");
        }

        // Extraların fiyatını bulalım stream api ile
        Double extrasTotal = 0.0;
        if(request.extras() != null && !request.extras().isEmpty()) {
             extrasTotal = request.extras().stream()
                    .mapToDouble(CheckoutRequest.ExtraItem::price)
                    .sum();
        }

        // Yeni final total
        Double newFinalTotal = appointment.checkoutDetails().originalTotal() + extrasTotal;

        // Yeni adisyonu oluşturuyoruz
        AppointmentModel.CheckoutDetails updatedDetails = new AppointmentModel.CheckoutDetails(
                appointment.checkoutDetails().originalTotal(),
                newFinalTotal,
                request.extras() != null ? request.extras() : List.of(), // null gelirse boş dizi ata
                request.paymentMethod(),
                LocalDateTime.now()
        );

        // Appointment objectini güncelle record kullandığımız için yeni instance oluşturarak kopyalıyoruz
        AppointmentModel completedAppointment = appointment.withCheckoutDetailsAndStatus(updatedDetails, AppointmentStatus.completed, false);

        // Db ye kaydet
        return appointmentRepository.save(completedAppointment);
    }


    // Para iadesi işlemi
    public void cancelAndRefundAppointment(String appointmentId, CustomPrincipal principal) {

        AppointmentModel appointment = getAppointmentByIdOrThrow(appointmentId);

        // Bu bir security değil state kontrolüdür bir hackleme girişimini değil randevunun durumunu kontrol eder
        // Bu yüzden business rule olarak geçer ve service classlarında kalır
        if ("cancelled".equals(appointment.status())) {
            throw new RuntimeException("Randevu zaten iptal edilmiş");
        }

        // Güvenlik anahtarını nodeJs e göndermek üzere headera ekliyoruz
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-internal-api-key", internalApiKey);

        // http isteğimizi oluşturuo headerı ekliyoruz
        HttpEntity<String> entity = new HttpEntity<>(headers);

        String url = nodeJsUrl + "/api/payment/refund/" + appointmentId;

        try {
            // Bu url ye git
            // Bu bir isteği olsun
            // Giderken bu entitiyle git
            // Nodedan dönecek cevabı bir string olarak kabul et
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);

            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new RuntimeException("Nodejs iadeyi yapmadı");
            }
        }

        catch (Exception e) {
            throw new RuntimeException("İade işlemi sırasında sunucu hatası:" + e.getMessage());
        }

        AppointmentModel cancelledAppointment = appointment.withStatusandisActive(AppointmentStatus.cancelled, false);
        appointmentRepository.save(cancelledAppointment);

    }
}