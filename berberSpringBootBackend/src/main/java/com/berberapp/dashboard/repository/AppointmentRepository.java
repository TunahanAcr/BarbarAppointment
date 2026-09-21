// Sadece veritabanına gider
package com.berberapp.dashboard.repository;

import com.berberapp.dashboard.model.AppointmentModel;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends MongoRepository<AppointmentModel, String> { // burda interface tanımladık çünkü db işlemleri hep aynı amelelik dolayısıyla class yerine interface tanımlayıp bırakıyoruz spring boot arkaplanda işlemleri hallediyor.

    List<AppointmentModel> findByBarberId(ObjectId barberId);
    List<AppointmentModel> findByBarberIdAndStaffId(ObjectId barberId, String staffId);
    List<AppointmentModel> findByBarberIdAndStatus(ObjectId barberId, String status);
    List<AppointmentModel> findByBarberIdAndStaffIdAndStatus(ObjectId barberId,String staffId, String status);
    List<AppointmentModel> findByBarberIdAndFullDate(ObjectId barberId, String fullDate);
    List<AppointmentModel> findByBarberIdAndStaffIdAndFullDate(ObjectId barberId, ObjectId staffId, String fullDate);


    /* Günlük kazanç eşittir */
    /* Topla */
    /* Status completed ise ve checkoutdetailsfinal null değilse ekle yoksa totalrpiceıal  */
    /* Status completed değilse totalrpiceıal  */
    @Aggregation(pipeline = {
            """
            { 
                '$match': { 'barberId': ?0, 'status': ?1, 'fullDate': ?2 } 
            }
            """,
            """
            { 
                '$group': { 
                    '_id': null,          
                    'totalDailyRevenue': {    
                        '$sum': {            
                            '$cond': [      
                                { '$eq': [ '$status', 'completed' ] }, 
                                { '$ifNull': [ '$checkoutDetails.finalTotal', '$totalPrice' ] }, 
                                '$totalPrice'
                            ] 
                        } 
                    } 
                } 
            }
            """
    })
    Double calculateDailyRevenue(String barberId, String status, String fullDate);


    // Çalışanın o günkü kazancı
    @Aggregation(pipeline = {
            """
            { 
                '$match': { 'barberId': ?0, staffId: ?1, 'status': ?2, 'fullDate': ?3 } 
            }
            """,
            """
            { 
                '$group': { 
                    '_id': null,          
                    'totalDailyRevenue': {    
                        '$sum': {            
                            '$cond': [      
                                { '$eq': [ '$status', 'completed' ] }, 
                                { '$ifNull': [ '$checkoutDetails.finalTotal', '$totalPrice' ] }, 
                                '$totalPrice'
                            ] 
                        } 
                    } 
                } 
            }
            """
    })
    Double calculateDailiyRevenueByBarberAndStaffAndStatusAndDate(ObjectId barberId, ObjectId staffId, String status, String date);


    // Aylık ciro
    @Aggregation(pipeline = {
            // ?0 ?1 gibi ifadeler parametleri sırasıyla yerine koymak için
            // gte grater than or equal lte less than or equal
            // bütün randevuları java programının ramine alıp backendde hesaplamak yerine db hesaplattırıp sadece fiyat almak daha performanslı
            "{'$match': {'barberId': ObjectId(?0), 'status': ?1, 'fullDate': {$gte: ?2, $lte: ?3} }}",
            // id null demek hiçbir şeye göre gruplama
            // totalrevenue ismini biz verdik bu match olan randevuların fiyatını toplayıp dön bize diyoruz
            "{'$group':  {'_id': null, 'totalRevenue': {$sum: '$checkoutDetails.finalTotal'}}}"
    })
    Double calculateTotalRevenue(String barberId, String status, String startFullDate, String endFullDate);
}