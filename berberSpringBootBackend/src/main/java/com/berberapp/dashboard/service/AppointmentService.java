package com.berberapp.dashboard.service;

import com.berberapp.dashboard.model.AppointmentModel;
import com.berberapp.dashboard.repository.AppointmentRepository;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.List;

@Service
public class AppointmentService { // Burda class tanımladık çünkü kendi business logic imizi yazıyoruz
    private final AppointmentRepository repository;

    public AppointmentService(AppointmentRepository repository) {
        this.repository = repository;
    }

    public List<AppointmentModel> getAllAppointments() {
        return repository.findAll();
    }

    public List<AppointmentModel> getByBarber(String barberId) {
        return repository.findByBarberId(new ObjectId(barberId));
    }

    public List<AppointmentModel> getPendingAppointments(String barberId) {
        return repository.findByBarberIdAndStatus(new ObjectId(barberId), "pending");
    }

    public AppointmentModel updateAppointmentStatus(String appointmentId, String status, Boolean isActive) {
        AppointmentModel appointment = repository.findById(appointmentId).orElseThrow(() -> new RuntimeException("Randevu Bulunamadı"));

        AppointmentModel newAppointment = appointment.withStatusandisActive(status, isActive );

        return repository.save(newAppointment);
    }

    // Günlük geliri hesaplamak için appointmentların priceını dön
    public int getAllPrice(String barberId, String status, String fullDate) {
        List<AppointmentModel> appointments = repository.findByBarberIdAndStatusAndFullDate(new ObjectId(barberId), status, fullDate);

        return appointments.stream()
                .mapToInt(AppointmentModel::totalPrice) // Listeyi sadece fiyatlardan oluşan sayı listesine çevir
                .sum(); // Hepsini Topla
    }

    public List<AppointmentModel> getDailyAppointments(ObjectId barberId, String fullDate) {
        return repository.findByBarberIdAndFullDate(barberId, fullDate);
    }

    public Double getMonthlyRevenue (String barberId, int year, int month) {

        YearMonth yearMonth = YearMonth.of(year, month);

        String startFullDate = String.format("%04d-%02d-01", year, month);
        String endFullDate = String.format("%04d-%02d-%02d", year, month, yearMonth.lengthOfMonth());

        Double totalRevenue = repository.calculateTotalRevenue(barberId, "approved", startFullDate, endFullDate);

        return totalRevenue != null ? totalRevenue : 0.0;
    }
}