package com.berberapp.dashboard.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record ExpensesValidateDto(
        @NotBlank(message = "Gider adı boş bırakılamaz.")
        @Size(min = 3, max = 50, message = "Gider adı 3-50 karaktera arası olmalıdır")
        String title,

        @NotNull(message = "Tutar boş bırakılamaz.")
        @Min(value = 1, message = "Gider tutarı en az 1 tl olmalıdır")
        @Max(value = 100000, message = "Gider tutarı en fazla 100.000 tl olabilir")

        Double amount,

        LocalDate date,

        @NotBlank(message = "Kategori boş bırakılamaz.")
        String category
) {}
