package com.berberapp.dashboard.controller;

import com.berberapp.dashboard.model.ExpensesModel;
import com.berberapp.dashboard.service.ExpensesService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
public class ExpensesController {

    private final ExpensesService expensesService;

    public  ExpensesController(ExpensesService expensesService) {
        this.expensesService = expensesService;
    }

    @PostMapping
    public ResponseEntity<ExpensesModel> addExpense(@RequestBody ExpensesModel expense) {
        ExpensesModel savedExpense = expensesService.addExpense(expense);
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
