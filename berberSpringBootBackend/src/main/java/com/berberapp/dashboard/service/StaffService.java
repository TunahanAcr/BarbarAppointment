package com.berberapp.dashboard.service;

import com.berberapp.dashboard.dto.StaffRequest;
import com.berberapp.dashboard.model.BarberUserModel;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.repository.BarberUserRepository;
import com.berberapp.dashboard.repository.StaffRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StaffService {
    private final StaffRepository staffRepository;
    private final PasswordEncoder passwordEncoder;
    private final BarberUserRepository barberUserRepository;

    public StaffService(StaffRepository staffRepository, PasswordEncoder passwordEncoder, BarberUserRepository barberUserRepository) {
        this.staffRepository = staffRepository;
        this.passwordEncoder = passwordEncoder;
        this.barberUserRepository = barberUserRepository;
    }

    // Herhangi bir hatada bütün işlemleri geri al
    @Transactional(rollbackFor = Exception.class)
    public StaffModel addStaff(String barberId, StaffRequest staffRequest) {

        System.out.println("Gelen staffReq:" + staffRequest);
        // Şifreyi hashliyoruz
        String hashedPassword = passwordEncoder.encode(staffRequest.password());

        BarberUserModel newAuthUser = new BarberUserModel(
                null,
                staffRequest.firstName(),
                staffRequest.lastName(),
                staffRequest.email(),
                hashedPassword,
                barberId,
                "ROLE_STAFF",
                java.time.Instant.now()
        );

        BarberUserModel savedUser = barberUserRepository.save(newAuthUser);

        // StaffModel classından yeni bir staff objesi oluşturup frontendden gelen barberId, name ve url bilgilerini koyuyoruz
        // Burda sadece randevu dükkan yönetimi için gerekli bilgiler olacak
        StaffModel newStaff = new StaffModel(
                null, // Mongo otomaik veriyor id yi
                savedUser.id(), // BarberUser collectipnundaki id yi de koyduk içine
                barberId,
                staffRequest.firstName(),
                staffRequest.lastName(),
                staffRequest.imageUrl(),
                null, null, null, null,
                staffRequest.email()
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
        System.out.println(updatedStaff);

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
