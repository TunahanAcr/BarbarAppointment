package com.berberapp.dashboard.model;

import org.springframework.cglib.core.Local;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Document(collection = "expenses")
public record ExpensesModel (
    @Id
     String id,

     String barberId, // Hangi berbere ait
     String title,
     Double amount,
     LocalDate date,
     String category
) {}
