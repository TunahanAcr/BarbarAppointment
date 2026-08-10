package com.berberapp.dashboard.dto;

import java.util.List;

public record CheckoutRequest(
        List<ExtraItem> extras,
        String paymentMethod
) {
    public record ExtraItem(
            String name,
            Double price
    ){}
}
