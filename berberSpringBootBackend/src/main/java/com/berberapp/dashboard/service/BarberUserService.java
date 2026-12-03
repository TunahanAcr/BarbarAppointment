package com.berberapp.dashboard.service;

import com.berberapp.dashboard.controller.BarberUserController;
import com.berberapp.dashboard.dto.SignupRequest;
import com.berberapp.dashboard.model.BarberUserModel;
import com.berberapp.dashboard.model.BarberModel;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.repository.BarberUserRepository;
import com.berberapp.dashboard.repository.BarberRepository;
import com.berberapp.dashboard.repository.StaffRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BarberUserService {

    private final StaffRepository staffRepository;
    @Value("${admin.code}")
    private String adminCode;

    private final PasswordEncoder passwordEncoder ;
    private final BarberUserRepository barberUserRepository;
    private final BarberRepository barberRepository;
    private final JwtService jwtService;



    public BarberUserService(PasswordEncoder passwordEncoder, BarberUserRepository barberUserRepository, BarberRepository barberRepository, JwtService jwtService, StaffRepository staffRepository) {
        this.passwordEncoder = passwordEncoder;
        this.barberUserRepository = barberUserRepository;
        this.barberRepository = barberRepository;
        this.jwtService = jwtService;
        this.staffRepository = staffRepository;
    }

    public BarberUserModel saveNewUser(String firstName, String lastName, String email, String password, String barberId, String role) {

        String hashedPassword = passwordEncoder.encode(password);

        // 1. KULLANICIYI HAZIRLA
        BarberUserModel newUser = new BarberUserModel(
                null, firstName, lastName, email, hashedPassword, barberId, role, java.time.Instant.now()
        );

        // 2. KULLANICIYI DB'YE KAYDET (Artık elinde geçerli bir MongoDB ID'si var)
        BarberUserModel savedUser = barberUserRepository.save(newUser);

        // 3. SADECE PATRON KAYIT OLUYORSA "USTA" PROFİLİ OLUŞTUR (Adminler pas geçsin)
        if (role.equals("ROLE_OWNER")) {
            StaffModel ownerStaffProfile = new StaffModel(
                    null,
                    savedUser.id(),    // ✅ İŞTE ŞİMDİ DOLU BİR ID GELDİ!
                    barberId,          // Sırlama kendi StaffModel constructor'ına göre düzenlenebilir
                    firstName,
                    lastName,
                    null,              // imageUrl
                    null,               // rating (veya null geçebilirsin)
                    null,                 // reviewCount (veya null geçebilirsin)
                    true,              // isActive
                    false,              // isDeleted
                    email
            );
            staffRepository.save(ownerStaffProfile);
        }

        // İşlem bitti, user'ı geri dön
        return savedUser;
    }
    @Transactional // İki farklı collectiona kayıt yapıyoruz birine yapıp öbüründe bağlantı koparsa sıkıntı çıkar bu yüzden ikisini aynı anda güncelle veya ikisini de güncelleme diyerek işlem bütünlüğü sağlıyoruz
    public BarberUserModel registerUserWithInviteCode (SignupRequest request) {
        // Email zaten var mı kontrolü
        if (barberUserRepository.findByEmail(request.email()).isPresent()) {
            throw new RuntimeException("Bu email zaten kullanımda"); // Buralarda method bizden bir barbaruser modeli beklediği için hata çıkarsa throw fırlatıyoruz ki uygulama çökmesin
        }

        // Eğer admin codeuyla kayıt oluyorsa rolü admin yap barberId si arama
        if (request.inviteCode().equals(adminCode)) {

            // Kullanıcı ile berberi eşleştirdik kullanıcıyı kayıt ediyoruzz
            // this yazmasakta olur ama okunabilirlik açısından iyi bu classın metodu olduğunu belirtiyor
            return this.saveNewUser(
                    request.firstName(),
                    request.lastName(),
                    request.email(),
                    request.password(),
                    null,// adminin barberId ye ihtiyacı yok
                    "ROLE_ADMIN"
            );
        }


        // Kullanıcının girdiği inviteCode ile dükkanı bul
        BarberModel barber = barberRepository.findByInviteCode(request.inviteCode()).orElseThrow(() -> new RuntimeException("Geçersiz Davet Kodu"));

        // Berber daha önceden başka kullanıcıyla eşleştirilmiş mi
        if(barber.claimed()) {
            throw new RuntimeException("Bu berber daha önce başkası ile eşleştirilmiş");
        }


        // Claimed true yapmamız lazım artık
        // recordlar immutable olduğu için true değeriyle yeni bir kopya oluşturup onu kaydediyoruz
        BarberModel updatedBarber = new BarberModel(
                barber.id(),
                barber.name(),
                barber.services(),
                barber.location(),
                barber.address(),
                barber.workingHours(),
                barber.rating(),
                barber.image(),
                barber.inviteCode(),
                true // claimed true yaptık
        );
        barberRepository.save(updatedBarber);

        // Kullanıcı ile berberi eşleştirdik kullanıcıyı kayıt ediyoruzz

        return this.saveNewUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                barber.id(), // requestte id bilgisi yok onu db den alıyoruz invite codea göre
                "ROLE_OWNER" // Sadece doğru admin codeunu vilen admin olabilir onun dışında herkesi user yapıyoruz
        );
    }


    public String loginUser(String email, String rawPassword) {
        // Kullanıcıyı Bul
        BarberUserModel user = barberUserRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

        // Şifreleri karşılaştır
        // Burda parolalar db ye kaydedilirken salt değeri de kaydedildiği için karşılaştırma yaparken o salt değerine göre yapar bu şekilde iki kullanıcı aynı password ile kayıt olsa bile hashlenmiş değerleri farklıdır
        boolean isMatch = passwordEncoder.matches(rawPassword, user.password());

        if (!isMatch) {
            throw new RuntimeException("Hatalı şifre veya email");
        }

        // staffId yi tutacak variable
        final String staffProfileIdString;

        // Eğer giriş yapan çalışansa dbden staffı bul staffProfileIdString değişkenine Stringe çevirerek koy
        if ("ROLE_STAFF".equals(user.role())) {
            StaffModel staffProfile = staffRepository.findByAuthUserId(user.id())
                    .orElseThrow(() -> new RuntimeException("Çalışan profili db de bulunamadı"));

            staffProfileIdString = String.valueOf(staffProfile.id());
        } else {
            // Giriş yapan patronsa staffId si null kalsın
            staffProfileIdString = null;
        }

        return jwtService.generateToken(user.id(), user.firstName(), user.email(), user.barberId(), user.role(), staffProfileIdString);
    }
}

