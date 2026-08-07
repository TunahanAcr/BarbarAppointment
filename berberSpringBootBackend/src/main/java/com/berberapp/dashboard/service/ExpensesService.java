package com.berberapp.dashboard.service;

import com.berberapp.dashboard.dto.ExpenseResponseDto;
import com.berberapp.dashboard.dto.ExpensesSummaryDto;
import com.berberapp.dashboard.dto.ExpensesValidateDto;
import com.berberapp.dashboard.model.ExpensesModel;
import com.berberapp.dashboard.repository.ExpensesRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Date;
import java.util.List;

@Service
public class ExpensesService {

    private final ExpensesRepository expensesRepository;

    public ExpensesService(ExpensesRepository expensesRepository) {
        this.expensesRepository = expensesRepository;
    }

    public ExpensesModel addExpense(ExpensesValidateDto expenseDto, String barberId) {

        LocalDate expenseDate = expenseDto.date() != null ? expenseDto.date() : LocalDate.now();


            ExpensesModel expense = new ExpensesModel(
                    null,
                    barberId,
                    expenseDto.title(),
                    expenseDto.amount(),
                    expenseDate,
                    expenseDto.category()
            );

        return expensesRepository.save(expense);
    }

    public ExpensesSummaryDto calculateMonthlyTotalExpenses(String barberId, int year, int month) {


        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<ExpensesModel> rawExpenses = expensesRepository.getExpensesForMonth(barberId, startDate,endDate);

        List<ExpenseResponseDto> expensesList = rawExpenses.stream()
                .map(expense -> new ExpenseResponseDto(
                        expense.id(),
                        expense.title(),
                        expense.amount(),
                        expense.date(),
                        expense.category()
                )).toList();

        double total = expensesList.stream()
                .mapToDouble(ExpenseResponseDto::amount).sum();

        return new ExpensesSummaryDto(total, expensesList);
    }

}
