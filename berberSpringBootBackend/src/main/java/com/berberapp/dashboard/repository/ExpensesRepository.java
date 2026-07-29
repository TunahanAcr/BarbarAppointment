package com.berberapp.dashboard.repository;

import com.berberapp.dashboard.model.ExpensesModel;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

// Repo oluştururken <> içine 2 bilgi vermek gerek birincisi hangi collectionu yöneteceği yani model classımız
// İkincisi ise Yönettiği alanın id tipi nedir int mi long mu string mi gibi
public interface ExpensesRepository extends MongoRepository<ExpensesModel, String> {

    // Belirli aralıktaki kazancı getir
    List<ExpensesModel> findByBarberIdAndDateBetween(String barberId, LocalDate startDate, LocalDate endDate );

    // Berberin tüm gider geçmişini getir
    List<ExpensesModel> findByBarberIdOrderByDateDesc(String barberId);

    // Aylık ciro
    @Aggregation(pipeline = {
            // ?0 ?1 gibi ifadeler parametleri sırasıyla yerine koymak için
            // gte grater than or equal lte less than or equal
            // bütün randevuları java programının ramine alıp backendde hesaplamak yerine db hesaplattırıp sadece fiyat almak daha performanslı
            "{'match': {'barberId': ?0, 'status': ?1, 'date': {$gte: ?2, $lte: ?3} }}",
            // id null demek hiçbir şeye göre gruplama
            // totalrevenue ismini biz verdik bu match olan randevuların fiyatını toplayıp dön bize diyoruz
            "{'group':  {'_id': null, 'totalRevenue': {$sum: '$price'}}}"
    })
    Double calculateTotalRevenue(String barberId, String status, LocalDate startDate, LocalDate endDate);
}
