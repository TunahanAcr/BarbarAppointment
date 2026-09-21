package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.dto.StaffRequest;
import com.berberapp.dashboard.service.StaffService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("api/staff")
public class StaffController {
    private final StaffService staffService;

    public StaffController(StaffService staffService) {
        this.staffService = staffService;
    }

    // Çalışan ekle
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<StaffModel> addStaff (@AuthenticationPrincipal CustomPrincipal principal, @Valid @RequestBody StaffRequest staffRequest) {
        StaffModel createdStaff = staffService.addStaff(principal.barberId(), staffRequest);
        return ResponseEntity.ok(createdStaff);
    }

    // Çalışanları getir
    @GetMapping("/my-staff")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<List<StaffModel>> getMyStaff (@AuthenticationPrincipal CustomPrincipal principal) {
        List<StaffModel> myStaff = staffService.getActiveStaff(principal.barberId());
        return ResponseEntity.ok(myStaff);
    }

    // Çalışan aktif pasif durumu
    @PatchMapping("/{staffId}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<StaffModel> updateStaffStatus (@AuthenticationPrincipal CustomPrincipal principal, @PathVariable String staffId) {
        StaffModel updatedStaff = staffService.toggleStaffActiveStatus(principal.barberId(),staffId);
        return ResponseEntity.ok(updatedStaff);
    }

    // Çalışan silme işlemi
    @DeleteMapping("/{staffId}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<String> deleteStaff (@AuthenticationPrincipal CustomPrincipal principal, @PathVariable String staffId) {
        staffService.removeStaff(principal.barberId(),staffId);
        return ResponseEntity.ok("Personel başarıyla sistemden kaldırıldı");
    }


}
