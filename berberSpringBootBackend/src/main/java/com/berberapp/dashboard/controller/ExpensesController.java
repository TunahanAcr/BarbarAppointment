package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.dto.ExpensesValidateDto;
import com.berberapp.dashboard.model.ExpensesModel;
import com.berberapp.dashboard.service.ExpensesService;
import com.berberapp.dashboard.service.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
public class ExpensesController {

    private final ExpensesService expensesService;
    private final JwtService jwtService;

    public  ExpensesController(ExpensesService expensesService, JwtService jwtService) {
        this.expensesService = expensesService;
        this.jwtService = jwtService;
    }

    @PostMapping
    public ResponseEntity<ExpensesModel> addExpense(@Valid @RequestBody ExpensesValidateDto expense, @RequestAttribute("barberId") String barberId) {

        ExpensesModel savedExpense = expensesService.addExpense(expense,barberId);

        return ResponseEntity.ok(savedExpense);
    }

    @GetMapping("monthly/{barberId}")
    public ResponseEntity<Double> getMonthlyExpenses(
            @PathVariable String barberId,
            @RequestParam int year,
            @RequestParam int month
    ) {
        Double total = expensesService.calculateMonthlyTotalExpenses(barberId, year, month);
        return ResponseEntity.ok(total);
    }


}
