const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const CustomError = require("../utils/CustomError");
const Staff = require("../models/Staff");
const Barber = require("../models/Barber");

exports.createReview = asyncHandler(async (req, res, next) => {
  // Reqbody den appointmentId sini puanı yorumu ve taglari Tokenden userId yi alıyoruz
  const { appointmentId, rating, comment, tags } = req.body;
  const userId = req.user.id;

  if (!appointment) {
    throw new CustomError("Randevu bulunamadı", 404);
  }

  // Mongoose transaction
  // Önce session başlatırız
  const session = await mongoose.startSession();

  // Transaction başlatırız
  session.startTransaction();

  // Randevuid sine göre randevuyu buluyoruz
  // Transactiona dahil olan işlemlerin sonuna bu şekilde session objesini vermeliyiz
  // findById metodu sadece id ye göreme arama yapar ve eğer id undefined gelmişse bunu farkeder ve null veya hata döner
  try {
    const appointment =
      await Appointment.findById(appointmentId).session(session);

    if (appointment.userId.toString() != userId) {
      throw new CustomError(
        "Sadece kendi randevunuzu değerlendirebilirsiniz",
        403,
      );
    }

    if (appointment.status != "completed") {
      throw new CustomError(
        "Sadece tamamlanmış randevulara yorum yapılabilir",
        403,
      );
    }

    // findOne sadece id yerine name email vb şeylere göre arama yapmayı sağlar.
    // Ama undefined bir şey geldiyse bunu farketmez ve collectionda karşısına çıkan ilk documenti döndürür güvenlik riski
    // Bu yüzden findOne kullandığında her zaman önce verinin varlığından emin ol
    if (!appointmentId) {
      throw new CustomError("Randevu Id si eksik veya hatalı geldi");
    }

    const existingReview = await Review.findOne({
      appointment: appointmentId,
    }).session(session);
    if (existingReview) {
      throw new CustomError("Bu randevu için zaten yorum yapılmış", 401);
    }

    // Kontrolleri geçtikten sonra yorumu oluştur ve kaydet
    // Update işlemlerinde transaction option içine yazılır
    const newReview = await Review.create(
      [
        {
          appointment: appointmentId,
          barber: { id: appointment.barberId, name: appointment.barberName },
          staff: { id: appointment.staffId, name: appointment.staffName },
          user: {
            id: userId,
            name: appointment.userName,
            avatar: req.user.avatar || null,
          }, // Tokene ilerde avatar ekleyebiliriz
          rating: rating,
          comment: comment,
          tags: tags || [],
        },
      ],
      { session },
    );

    // Staffın puanını güncelle
    // Aggregation ile ustanın tüm yorumlarının ortalamasını alıyoruz
    // Aggregationlarda $match her zaman ilk sırada olmalıdır yoksa yazdığımız db indexleri çalışmaz
    const staffStats = await Review.aggregate([
      { $match: { "staff.id": appointment.staffId } },
      {
        // Zaten staffId ye göre match işlemi yapıp sadece o çalışanın yorumları elimizde olduğu için tekrardan aynı id ile gruplamaya gerek yok null yazabiliriz ama _id vermek syntax zorunluluğu
        $group: {
          _id: null, // id ye göre grupla
          avgRating: { $avg: "$rating" }, // $avg operatörü ile rating fieldının ortalamasını al avgRatinge koy
          totalReviews: { $sum: 1 }, // Her yorum geldipinde totalReviewsi 1 arttır
        },
      },
    ]).session(session);

    if (staffStats.length > 0) {
      await Staff.findByIdAndUpdate(
        appointment.staffId,
        {
          rating: Number(staffStats[0].avgRating.toFixed(1)),
          reviewCount: staffStats[0].totalReviews,
        },
        { session },
      );
    }

    const barberStats = await Review.aggregate([
      { $match: { "barber.id": appointment.barberId } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]).session(session);

    if (barberStats.length > 0) {
      await Barber.findByIdAndUpdate(
        appointment.barberId,
        {
          rating: Number(barberStats[0].avgRating.toFixed(1)),
          reviewCount: barberStats[0].totalReviews,
        },
        { session },
      );
    }

    // Her şey kusursuz işledi db ye kalıcı olarak yaz sessionı sonlandır
    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Yorumunuz başarıyla kaydedildi",
      data: newReview[0],
    });
  } catch (error) {
    // Error çıkarsa işlemleri geri al rollback
    await session.abortTransaction();
    // asyncHandler yakalasın diye hatayı tekrar fırlat
    throw error;
  } finally {
    // Sessionı sonlandır
    session.endSession();
  }
});

exports.getBarberReviews = asyncHandler(async (req, res, next) => {
  const { barberId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const reviews = await Review.find({ "barber.id": barberId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments({ "barber.id": barberId });

  res.status(200).json({
    success: true,
    data: reviews,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
    },
  });
});
