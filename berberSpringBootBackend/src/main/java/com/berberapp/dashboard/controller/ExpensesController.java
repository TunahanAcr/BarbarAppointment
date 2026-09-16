package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.CustomPrincipal;
import com.berberapp.dashboard.dto.ExpenseResponseDto;
import com.berberapp.dashboard.dto.ExpensesSummaryDto;
import com.berberapp.dashboard.dto.ExpensesValidateDto;
import com.berberapp.dashboard.model.ExpensesModel;
import com.berberapp.dashboard.service.ExpensesService;
import com.berberapp.dashboard.service.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpensesController {

    private final ExpensesService expensesService;
    private final JwtService jwtService;

    public  ExpensesController(ExpensesService expensesService, JwtService jwtService) {
        this.expensesService = expensesService;
        this.jwtService = jwtService;
    }

    // Dükkanın giderlerini ekleme
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ExpensesModel> addExpense(@Valid @RequestBody ExpensesValidateDto expense, @AuthenticationPrincipal CustomPrincipal principal) {

        ExpensesModel savedExpense = expensesService.addExpense(expense,principal.barberId());

        return ResponseEntity.ok(savedExpense);
    }

    // Aylık gider
    @GetMapping("monthly")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ExpensesSummaryDto> getMonthlyExpenses(
            @AuthenticationPrincipal CustomPrincipal principal, // Id gibi bilgileri tokenden al hep
            @RequestParam int year,
            @RequestParam int month
    ) {
        ExpensesSummaryDto expenseList = expensesService.calculateMonthlyTotalExpenses(principal.barberId(), year, month);

        return ResponseEntity.ok(expenseList);
    }

}
