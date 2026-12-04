const Appointment = require("../models/Appointment");
const Barber = require("../models/Barber");
const { appointmentSchema } = require("../validation");
const asyncHandler = require("../middleware/asyncHandler");
const CustomError = require("../utils/CustomError");
const { generateIyzicoUrl } = require("../services/paymentService");

//Randevu Oluşturma
exports.createAppointment = asyncHandler(async (req, res, next) => {
  //Frontend den sadece randevu detayları
  const { error } = appointmentSchema.validate(req.body, {
    abortEarly: false, //Tüm hataları döndür
  });

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message);
    throw new CustomError(`Veri Hatası: ${errorMessages.join(", ")}`, 400);
  }

  const { barberId, time, fullDate } = req.body; //Frontend den gelen berberId ve saat ve tarihi alıyoruz

  // Lean sadece ham JSON verisi döndürür, gereksiz yükleri atar.
  //Berberin çalışma saatlerini ve hizmetlerini alıyoruz
  const barber = await Barber.findById(barberId)
    .select("workingHours services -_id")
    .lean();

  if (!barber) {
    throw new CustomError("Berber bulunamadı", 404);
  }

  const { open, close } = barber.workingHours;

  const isShopOpen = (openTime, closeTime, selectedTime) => {
    const [openHour, openMinute] = openTime.split(":").map(Number);
    const [closeHour, closeMinute] = closeTime.split(":").map(Number);
    const [selectedHour, selectedMinute] = selectedTime.split(":").map(Number);

    const openTimeInMinutes = openHour * 60 + openMinute;
    const closeTimeInMinutes = closeHour * 60 + closeMinute;
    const selectedTimeInMinutes = selectedHour * 60 + selectedMinute;

    return (
      selectedTimeInMinutes >= openTimeInMinutes &&
      selectedTimeInMinutes <= closeTimeInMinutes - 30
    );
  };

  if (!isShopOpen(open, close, time)) {
    throw new CustomError(
      `Üzgünüz, seçtiğiniz saat berberin çalışma saatleri dışında. Çalışma saatleri: ${open} - ${close}`,
    );
  }

  const isTimePast = (selectedTime, selectedDate) => {
    // Şu anki tarih ve saat ile seçilen tarih ve saati karşılaştırmak için Date nesnelerini kullanıyoruz
    const now = new Date();
    const appointmentDate = new Date(selectedDate);

    // Sadece günleri karşılaştırmak için saat, dakika, saniye ve milisaniyeyi sıfırlıyoruz
    now.setHours(0, 0, 0, 0);
    appointmentDate.setHours(0, 0, 0, 0);

    if (appointmentDate < now) return true; // Seçilen tarih geçmişteyse direkt hata (true) döndür
    if (appointmentDate > now) return false; // Seçilen tarih gelecekteyse false döndür

    // Eğer seçilen tarih bugünün tarihi ise, saati kontrol ediyoruz
    const [selectedHour, selectedMinute] = selectedTime.split(":").map(Number);
    const realNow = new Date();
    const currentHour = realNow.getHours();
    const currentMinute = realNow.getMinutes();

    return (
      selectedHour < currentHour ||
      (selectedHour === currentHour && selectedMinute < currentMinute)
    );
  };

  if (isTimePast(time, fullDate)) {
    throw new CustomError(
      "Üzgünüz, seçtiğiniz saat geçmiş bir zamana ait. Lütfen geçerli bir saat seçin.",
    );
  }

  const {
    barberName,
    staffId,
    staffName,
    date,
    services,
    bookingPaymentMethod,
  } = req.body;

  const initialStatus =
    bookingPaymentMethod === "online" ? "approved" : "pending";

  //Aynı berber, aynı gün, aynı saatte randevu var mı kontrol et
  const existingAppointment = await Appointment.findOne({
    barberId: barberId,
    staffId: staffId, // staffId ekledik, böylece aynı berberin farklı personelleri için aynı saatte randevu alınabilir
    date: date,
    time: time,
    status: { $ne: "cancelled" }, //İptal edilmiş randevuları dikkate alma
  }).lean();

  if (existingAppointment) {
    throw new CustomError(
      "Üzgünüz, seçtiğiniz saat dolu. Lütfen başka bir saat seçin.",
    );
  }

  // Müşterinin seçtiği hizmetlerin id lerini alıyoruz
  const requestedServiceIds = services.map((service) => service._id.toString());

  // Db den berberin hizmetlerini alıyoruz ve müşterinin seçtiği hizmetlerle eşleşenleri filtreliyoruz
  const selectedServicesFromDb = barber.services.filter((service) =>
    requestedServiceIds.includes(service._id.toString()),
  );

  // Dbden eşleştirdiğimiz hizmetlerin sayısı ile müşterinin seçtiği hizmetlerin sayısını karşılaştırıyoruz. Eğer eşleşen hizmet sayısı farklıysa, bu demektir ki müşterinin seçtiği hizmetlerden bazıları geçersiz.
  if (selectedServicesFromDb.length !== services.length) {
    throw new CustomError(
      "Üzgünüz, seçtiğiniz hizmetlerden bazıları geçersiz. Lütfen tekrar deneyin.",
      400,
    );
  }

  // Toplam fiyatı dbden gelen veriyle hesaplıyoruz
  const totalPrice = selectedServicesFromDb.reduce(
    (sum, service) => sum + service.price,
    0,
  );

  const newAppointment = new Appointment({
    barberId,
    barberName,
    staffId,
    staffName,
    date,
    time,
    fullDate,
    services,
    totalPrice, // İlk baştaki randevu tutarı ekstralar falan yok
    userName: req.user.name,
    userId: req.user.id, //Token
    status: initialStatus,
    bookingPaymentMethod,
    checkoutDetails: {
      originalTotal: totalPrice,
      finalTotal: totalPrice, // Başlangıçta ekstra durumu olmayacağı için
      extras: [],
      paymentMethod: null,
    },
  }); // requestin body sinde appointmentData var onu Appointment schemamıza koyuyoruz

  //DB ye kaydet
  await newAppointment.save();

  let paymentUrl = null;

  if (bookingPaymentMethod === "online") {
    try {
      paymentUrl = await generateIyzicoUrl(
        newAppointment,
        req.user,
        req.ip || "85.34.78.112",
      );
    } catch (error) {
      console.error("İyzico ödeme URL'si oluşturulamadı:", error);
      await newAppointment.deleteOne(); // Randevuyu sil, çünkü ödeme URL'si oluşturulamadı
      throw new CustomError(
        "Ödeme işlemi sırasında bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
        500,
      );
    }
  }

  res.status(201).json({
    message: "Randevu Başarıyla Oluşturuldu",
    data: newAppointment,
    paymentUrl: paymentUrl,
  });
});

//Kullancının bütün randevularını getir
exports.getMyAppointments = asyncHandler(async (req, res) => {
  const userId = req.user.id; //Giriş yapanın token içindeki id si

  //Db de id ile eşleşenleri bul
  //.sort({createdAt: -1}) En yeni randevu en üstte olsun
  const randevular = await Appointment.find({ userId: userId })
    .sort({
      createdAt: -1,
    })
    .select("-__v"); //__v yi istemiyoruz

  res.json(randevular);
});

//Belirli bir gündeki dolu saatleri getir
exports.getAvailability = asyncHandler(async (req, res) => {
  const { barberId, staffId, date } = req.body;

  // {"barberId": { "$ne": null },"date": { "$gt": "" }} tarzında bir sorgu gelirse bütün boş saatler döner ve çok fazla veri varsa sunucu çöker. Bunu engellemek için tip kontrolü yapıyoruz
  if (
    typeof barberId !== "string" ||
    typeof staffId !== "string" ||
    typeof date !== "string"
  ) {
    return res.status(400).json({ message: "Geçersiz Veri Formatı" });
  }

  //Bu berberin bu tarihteki tüm randevuları

  const randevular = await Appointment.find({
    barberId: barberId,
    staffId: staffId, // Seçilen ustanın takvimi
    date: date,
    status: { $ne: "cancelled" }, //$ne not equal anlamında
  }).select("time");

  const busyTimes = randevular.map((r) => r.time);
  res.json(busyTimes);
});

//Randevu İptali
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params; //Linkteki ID yi al
  const userId = req.user.id; //Token dan kullanıcı id sini al

  //Sadece kendi randevusunu iptal edebilsin

  //findByIdAndUpdate(ID,{Yeni Verileri}, {new:true})
  const updatedAppointment = await Appointment.findOneAndUpdate(
    {
      _id: id,
      userId: userId,
    },
    {
      //Burada veriyi silmiyoruz sadece "status" diye bir alan uydurup güncelliyoruz
      status: "cancelled",
      isActive: false, //Randevu iptal edildiğinde aktiflik durumunu false yapıyoruz
    },
    { new: true }, //Güncelennmiş halini bana geri döndür
  );

  if (!updatedAppointment) {
    return res.status(404).json({ message: "Randevu Bulunamadı" });
  }

  res.json({ message: "Randevu iptal edildi", data: updatedAppointment });
});

exports.getAppointmentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  console.log("Id geldi:", id);

  console.log("Randevu aranıyor");
  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res
      .status(404)
      .json({ success: false, message: "Aradığınız randebu bulunamdı" });
  }

  console.log("Randevu bulundu:", appointment);

  if (appointment.userId.toString() !== req.user.id.toString()) {
    return res.status(403).json({ success: false, message: "Yetkisiz erişim" });
  }

  res.status(200).json(appointment);
});
