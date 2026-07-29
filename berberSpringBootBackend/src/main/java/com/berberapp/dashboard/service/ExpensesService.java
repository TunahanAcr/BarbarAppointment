package com.berberapp.dashboard.service;

import com.berberapp.dashboard.model.ExpensesModel;
import com.berberapp.dashboard.repository.ExpensesRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class ExpensesService {

    private final ExpensesRepository expensesRepository;

    public ExpensesService(ExpensesRepository expensesRepository) {
        this.expensesRepository = expensesRepository;
    }

    public ExpensesModel addExpense(ExpensesModel expense) {

        if (expense.date() == null) {
            expense = new ExpensesModel(
                    expense.id(),
                    expense.barberId(),
                    expense.title(),
                    expense.amount(),
                    LocalDate.now(),
                    expense.category()
            );
        }

        return expensesRepository.save(expense);
    }

    public Double calculateMonthlyTotalExpenses(String barberId, int year, int month) {


        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        List<ExpensesModel> monthlyExpenses = expensesRepository.findByBarberIdAndDateBetween(barberId, startDate,endDate);


        // --- BURASI BİZİM AJANIMIZ (LOGLAR) ---
        System.out.println("🔍 [FİNANS RAPORU] Aranan Berber ID: " + barberId);
        System.out.println("📅 Tarih Aralığı: " + startDate + " ile " + endDate);
        System.out.println("📦 Bulunan Gider Sayısı: " + monthlyExpenses.size());

        return monthlyExpenses.stream()
                .mapToDouble(ExpensesModel::amount)
                .sum();
    }

}
