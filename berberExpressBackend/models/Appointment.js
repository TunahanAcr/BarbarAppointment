const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema({
  barberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Barber",
    required: true,
  },

  barberName: String, //Hangi Berber
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
    required: true,
  },
  staffName: {
    type: String,
    required: true,
  }, //Hangi Personel
  date: String, //Hangi Gün
  time: String, //Saat Kaçta
  fullDate: String, //Tam Tarih Bilgisi
  services: Array, // Hangi Hizmetler
  totalPrice: Number, //Kaç Para

  userName: {
    //Randevuyu kim aldı
    type: String,
    default: "Ahmet Yılmaz",
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Kullanıcıya referans verir
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "approved", "completed", "noShow", "cancelled"],
    default: "pending",
  },

  bookingPaymentMethod: {
    type: String,
    enum: ["online", "at_salon"],
    default: "at_salon",
  },

  onlinePaidAmount: {
    type: Number,
    default: 0,
  },
  // İade işlemleri için bu id yi saklıyoruz
  iyzicoPaymentId: {
    type: String,
    default: null,
  },
  refundStatus: {
    type: String,
    enum: ["none", "processing", "full", "partial", "failed"], // Sadece bu değerleri kabul eder
    default: "none",
  },
  // Adisyon Kasa detayları
  checkoutDetails: {
    originalTotal: { type: "Number" }, // İlk fiyat

    extras: [{ name: { type: "String" }, price: { type: "Number" } }],

    finalTotal: { type: "Number" }, // Ekstraların eklendiği fiyat

    paymentMethod: {
      type: "String",
      enum: ["CASH", "CREDIT_CARD", "ONLINE", null],
    },

    completedAt: { type: "Date" }, // Her şey bitti ödeme alındı zamanı
  },

  isActive: { type: Boolean, default: true }, //Randevu aktif mi? (iptal edilirse false olur)
  isReviewed: { type: Boolean, default: false },

  createdAt: {
    //Ne zaman aldı
    type: Date,
    default: Date.now,
  },
});

//Aynı berber, aynı gün, aynı saatte sadece 1 randevu olabilir
AppointmentSchema.index(
  { barberId: 1, staffId: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }, //İptal edilmiş randevuları dikkate alma
);

const Appointment = mongoose.model("Appointment", AppointmentSchema);

// 1. Mongoose'un sessizce yuttuğu hataları konsola yazdırması için dinleyici (listener) ekliyoruz:
Appointment.on("index", function (error) {
  if (error) {
    console.log("🚨 Index Yaratma Hatası:", error.message);
  } else {
    console.log("✅ Indexler arka planda başarıyla oluşturuldu!");
  }
});

// 2. İşi şansa bırakmıyoruz! Mongoose'a "Ne yapıyorsan bırak ve bu indexleri DB'ye yaz" emri veriyoruz:
Appointment.syncIndexes()
  .then(() =>
    console.log(
      "🛠️ syncIndexes komutu çalıştı: İndeksler veritabanı ile eşitlendi.",
    ),
  )
  .catch((err) => console.log("🚨 syncIndexes Hatası:", err));

module.exports = Appointment;
