package com.berberapp.dashboard.dto;

import java.util.List;

public record ExpensesSummaryDto (
    Double totalAmount,
    List<ExpenseResponseDto> expenses
){}
