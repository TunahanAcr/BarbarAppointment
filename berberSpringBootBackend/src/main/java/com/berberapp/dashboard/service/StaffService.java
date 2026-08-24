package com.berberapp.dashboard.service;

import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.repository.StaffRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StaffService {
    private final StaffRepository staffRepository;

    public StaffService(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    public StaffModel addStaff(String barberId, StaffRequest staffRequest) {
        // StaffModel classından yeni bir staff objesi oluşturup frontendden gelen barberId, name ve url bilgilerini koyuyoruz
        StaffModel newStaff = new StaffModel(
                null, // Mongo otomaik veriyor id yi
                barberId,
                staffRequest.firstName(),
                staffRequest.lastName(),
                staffRequest.imageUrl(),
                null, null, null, null
                );

        return staffRepository.save(newStaff);
    }

    public List<StaffModel> getActiveStaff(String barberId) {
        return staffRepository.findByBarberIdAndIsDeletedFalse(barberId);
    }

    public StaffModel toggleStaffActiveStatus(String barberId, String staffId) {
        StaffModel existing = staffRepository.findById(staffId)
                .orElseThrow(() -> new RuntimeException("Aradığınız çalışan bulunamadı"));

        // Berber kendi çalışanını mı siliyor kontrolü
        if (!existing.barberId().equals(barberId)) {
            throw new RuntimeException("Bu işlem için yetkiniz yok");
        }

        // Mevcut durumun tersini alıyoruz
        StaffModel updatedStaff = existing.withActive(!existing.isActive());

        return staffRepository.save(updatedStaff);
    }

    public void removeStaff(String barberId, String staffId) {
        StaffModel existing = staffRepository.findById(staffId)
                .orElseThrow(() -> new RuntimeException("Aradığınız çalışan bulunamadı"));

        // Berber kendi çalışanını mı siliyor kontrolü
        if (!existing.barberId().equals(barberId)) {
            throw new RuntimeException("Bu işlem için yetkiniz yok");
        }

        // Staff recordundaki withActive metoduna false bilgisini gönderiyoruz
       StaffModel updatedStaff = existing.withDeleted(true);

        // Bir şey return etmiyoruz
        staffRepository.save(updatedStaff);
    }
}
