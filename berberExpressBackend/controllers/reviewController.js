const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const CustomError = require("../utils/CustomError");
const Staff = require("../models/Staff");
const Barber = require("../models/Barber");
const Review = require("../models/Review");

// Randevu oluşturma
exports.createReview = asyncHandler(async (req, res, next) => {
  // Mongoose transaction
  // Önce session başlatırız
  const session = await mongoose.startSession();

  // Transaction başlatırız
  session.startTransaction();

  // Randevuid sine göre randevuyu buluyoruz
  // Transactiona dahil olan işlemlerin sonuna bu şekilde session objesini vermeliyiz
  // findById metodu sadece id ye göreme arama yapar ve eğer id undefined gelmişse bunu farkeder ve null veya hata döner
  try {
    // Reqbody den appointmentId sini puanı yorumu ve taglari Tokenden userId yi alıyoruz
    const { appointmentId, rating, comment, tags } = req.body;
    const userId = req.user.id;

    if (!appointmentId) {
      throw new CustomError("Randevu Id si eksik veya hatalı geldi", 400);
    }

    if (!rating || rating < 1 || rating > 5) {
      throw new CustomError("Puanlama 1 ile 5 arasında olmalıdır", 400);
    }

    const appointment =
      await Appointment.findById(appointmentId).session(session);

    if (!appointment) {
      throw new CustomError("Randevu bulunamadı.", 404);
    }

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

    if (appointment.isReviewed) {
      throw new CustomError("Bu randevu için zaten yorum yapılmış", 409);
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
          status: "pending",
        },
      ],
      { session },
    );

    // 2. Randevuyu değerlendirildi olarak işaretle
    await Appointment.findByIdAndUpdate(
      appointmentId,
      { isReviewed: true },
      { session },
    );

    // Her şey kusursuz işledi db ye kalıcı olarak yaz sessionı sonlandır
    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Yorumunuz alındı, onaylandıktan sonra yayınlanacaktır.",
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

// Sadece approved randevuları çekme
exports.getBarberReviews = asyncHandler(async (req, res, next) => {
  const { barberId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const reviews = await Review.find({
    "barber.id": barberId,
    status: "approved",
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Review.countDocuments({
    "barber.id": barberId,
    status: "approved",
  });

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
