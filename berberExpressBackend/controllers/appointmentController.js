const Appointment = require("../models/Appointment");
const Barber = require("../models/Barber");
const { appointmentSchema } = require("../validation");
const Service = require("../models/Service");
const asyncHandler = require("../middleware/asyncHandler");
const CustomError = require("../utils/CustomError");

//Randevu Oluşturma
exports.createAppointment = asyncHandler(async (req, res) => {
  const { barberId, time, fullDate } = req.body; //Frontend den gelen berberId ve saat ve tarihi alıyoruz

  // Lean sadece ham JSON verisi döndürür, gereksiz yükleri atar.
  const {
    workingHours: { open, close },
  } = await Barber.findById(barberId).select("workingHours -_id").lean(); //Berberin çalışma saatlerini alıyoruz

  console.log("Berber Çalışma Saatleri:", open, close);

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

    if (appointmentDate > now) {
      return false; // Seçilen tarih geçmişteyse false döneriz
    }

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

  //Frontend den sadece randevu detayları
  const { error } = appointmentSchema.validate(req.body, {
    abortEarly: false, //Tüm hataları döndür
  });

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message);
    throw new CustomError(`Veri Hatası: ${errorMessages.join(", ")}`, 400);
  }

  const { barberName, date, services, bookingPaymentMethod } = req.body;

  const initialStatus =
    bookingPaymentMethod === "online" ? "approved" : "pending";

  //Aynı berber, aynı gün, aynı saatte randevu var mı kontrol et
  const existingAppointment = await Appointment.findOne({
    barberId: barberId,
    date: date,
    time: time,
    status: { $ne: "cancelled" }, //İptal edilmiş randevuları dikkate alma
  }).lean();

  if (existingAppointment) {
    throw new CustomError(
      "Üzgünüz, seçtiğiniz saat dolu. Lütfen başka bir saat seçin.",
    );
  }

  //Toplam fiyatı db den hesapla
  const servicesFromDb = await Service.find({
    _id: { $in: services.map((s) => s._id) },
  });

  const totalPrice = servicesFromDb.reduce(
    (sum, service) => sum + service.price,
    0,
  );

  const newAppointment = new Appointment({
    barberId,
    barberName,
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

  res
    .status(201)
    .json({ message: "Randevu Başarıyla Oluşturuldu", data: newAppointment });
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
  const { barberId, date } = req.body;

  // {"barberId": { "$ne": null },"date": { "$gt": "" }} tarzında bir sorgu gelirse bütün boş saatler döner ve çok fazla veri varsa sunucu çöker. Bunu engellemek için tip kontrolü yapıyoruz
  if (typeof barberId !== "string" || typeof date !== "string") {
    return res.status(400).json({ message: "Geçersiz Veri Formatı" });
  }

  //Bu berberin bu tarihteki tüm randevuları

  const randevular = await Appointment.find({
    barberId: barberId,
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
