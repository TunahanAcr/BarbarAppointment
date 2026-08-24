package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.model.StaffModel;
import com.berberapp.dashboard.service.StaffRequest;
import com.berberapp.dashboard.service.StaffService;
import org.springframework.http.ResponseEntity;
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

    @PostMapping
    public ResponseEntity<StaffModel> addStaff (@AuthenticationPrincipal CustomPrincipal principal, @RequestBody StaffRequest staffRequest) {
        StaffModel createdStaff = staffService.addStaff(principal.barberId(), staffRequest);
        return ResponseEntity.ok(createdStaff);
    }

    @GetMapping("/my-staff")
    public ResponseEntity<List<StaffModel>> getMyStaff (@AuthenticationPrincipal CustomPrincipal principal) {
        List<StaffModel> myStaff = staffService.getActiveStaff(principal.barberId());
        return ResponseEntity.ok(myStaff);
    }

    @PatchMapping("/{staffId}")
    public ResponseEntity<StaffModel> updateStaffStatus (@AuthenticationPrincipal CustomPrincipal principal, @PathVariable String staffId) {
        StaffModel updatedStaff = staffService.toggleStaffActiveStatus(principal.barberId(),staffId);
        return ResponseEntity.ok(updatedStaff);
    }

    @DeleteMapping("/{staffId}")
    public ResponseEntity<String> deleteStaff (@AuthenticationPrincipal CustomPrincipal principal, @PathVariable String staffId) {
        staffService.removeStaff(principal.barberId(),staffId);
        return ResponseEntity.ok("Personel başarıyla sistemden kaldırıldı");
    }


}
