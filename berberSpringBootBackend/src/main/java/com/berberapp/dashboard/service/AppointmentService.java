package com.berberapp.dashboard.service;

import com.berberapp.dashboard.dto.CheckoutRequest;
import com.berberapp.dashboard.exceptions.ResourceNotFoundException;
import com.berberapp.dashboard.model.AppointmentModel;
import com.berberapp.dashboard.repository.AppointmentRepository;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;

import org.springframework.security.access.AccessDeniedException;import java.time.*;
import java.util.List;

@Service
public class AppointmentService { // Burda class tanımladık çünkü kendi business logic imizi yazıyoruz
    private final AppointmentRepository appointmentRepository;

    public AppointmentService(AppointmentRepository repository) {
        this.appointmentRepository = repository;
    }



    public List<AppointmentModel> getAllAppointments() {
        return appointmentRepository.findAll();
    }



    public List<AppointmentModel> getByBarber(String barberId) {
        return appointmentRepository.findByBarberId(new ObjectId(barberId));
    }



    public List<AppointmentModel> getPendingAppointments(String barberId) {
        return appointmentRepository.findByBarberIdAndStatus(new ObjectId(barberId), "pending");
    }



    public AppointmentModel updateAppointmentStatus(String appointmentId, String status, Boolean isActive) {
        AppointmentModel appointment = appointmentRepository.findById(appointmentId).orElseThrow(() -> new RuntimeException("Randevu Bulunamadı"));

        AppointmentModel newAppointment = appointment.withStatusandisActive(status, isActive );

        return appointmentRepository.save(newAppointment);
    }



    // Günlük geliri hesaplamak için appointmentların priceını dön
    public int getAllPrice(String barberId, String status, String fullDate) {
        Integer totalDailyRevenue = appointmentRepository.calculateDailyRevenue(barberId, status, fullDate);

        return totalDailyRevenue != null ? totalDailyRevenue : 0;
    }



    public List<AppointmentModel> getDailyAppointments(ObjectId barberId, String fullDate) {
        return appointmentRepository.findByBarberIdAndFullDate(barberId, fullDate);
    }



    public Double getMonthlyRevenue (String barberId, int year, int month) {

        YearMonth yearMonth = YearMonth.of(year, month);

        String startFullDate = String.format("%04d-%02d-01", year, month);
        String endFullDate = String.format("%04d-%02d-%02d", year, month, yearMonth.lengthOfMonth());

        Double totalRevenue = appointmentRepository.calculateTotalRevenue(barberId, "approved", startFullDate, endFullDate);

        return totalRevenue != null ? totalRevenue : 0.0;
    }




    public AppointmentModel getAppointmentById(String appointmnetId, String currentBarberId) {

        AppointmentModel appointment = appointmentRepository.findById(appointmnetId)
                .orElseThrow(() -> new ResourceNotFoundException("Randevu Bulunamadı"));

        if (!appointment.barberId().equals(currentBarberId)) {
            throw new AccessDeniedException("Yetkiniz yok");
        }

        return appointment;
    }


    public AppointmentModel checkoutAppointment(String appointmentId, String currentBarberId, CheckoutRequest request) {
        // Randevuyu bul
        AppointmentModel appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Randevu bulunamadı"));

        // Randevu gerçekten gönderene mi ait
        if (!appointment.barberId().equals(currentBarberId)) {
            throw new AccessDeniedException("Sadece kendi randevunuzu görüntüleyebilirsiniz");
        }

        // Güvenlik kontrolü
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
        AppointmentModel completedAppointment = new AppointmentModel(
                appointment.id(),
                appointment.barberId(),
                appointment.barberName(),
                appointment.date(),
                appointment.time(),
                appointment.fullDate(),
                appointment.services(),
                appointment.totalPrice(),
                appointment.userName(),
                appointment.userId(),
                "completed", // Statusü güncelledik
                updatedDetails, // Adisyonu güncelledik
                false, // isActive false yaptık
                appointment.createdAt()
                );

        // Db ye kaydet
        return appointmentRepository.save(completedAppointment);
    }
}