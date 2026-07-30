package com.berberapp.dashboard.repository;

import com.berberapp.dashboard.model.ExpensesModel;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;

// Repo oluştururken <> içine 2 bilgi vermek gerek birincisi hangi collectionu yöneteceği yani model classımız
// İkincisi ise Yönettiği alanın id tipi nedir int mi long mu string mi gibi
public interface ExpensesRepository extends MongoRepository<ExpensesModel, String> {

    // Belirli aralıktaki kazancı getir
    @Query("{ 'barberId': ?0, 'date': { $gte: ?1, $lte: ?2 } }")
    List<ExpensesModel> getExpensesForMonth (String barberId, LocalDate startDate, LocalDate endDate );

    // Berberin tüm gider geçmişini getir
    List<ExpensesModel> findByBarberIdOrderByDateDesc(String barberId);


}
