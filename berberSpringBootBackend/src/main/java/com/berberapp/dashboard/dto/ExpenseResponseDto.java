package com.berberapp.dashboard.dto;

import java.time.LocalDate;

public record ExpenseResponseDto (
    String id,
    String title,
    Double amount,
    LocalDate date,
    String category
){}
