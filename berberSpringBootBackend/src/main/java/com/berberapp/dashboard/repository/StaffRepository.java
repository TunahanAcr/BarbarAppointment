package com.berberapp.dashboard.repository;

import com.berberapp.dashboard.model.StaffModel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface StaffRepository extends MongoRepository<StaffModel,String> {
    // Berber izinde olanlar dahil bütün çalışanlarını görsün
    List<StaffModel> findByBarberIdAndIsDeletedFalse(String barberId);
}
