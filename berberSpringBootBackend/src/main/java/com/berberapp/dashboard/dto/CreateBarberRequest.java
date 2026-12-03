package com.berberapp.dashboard.dto;

import com.berberapp.dashboard.model.BarberModel;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;

import java.util.List;

public record CreateBarberRequest(
        @NotBlank String name,
        List<BarberModel.ServiceModel> services,
        GeoJsonPoint location,
        BarberModel.Address fullAddress,
        BarberModel.WorkingHours workingHours,
        String image
) {}
