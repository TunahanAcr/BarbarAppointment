const iyzipay = require("../utils/iyzipay"); // Kendi oluşturduğum ayar dosyası
const Iyzipay = require("iyzipay");
const asyncHandler = require("../middleware/asyncHandler");
const Appointment = require("../models/Appointment");

/* exports.initializePayment = asyncHandler(async (req, res) => {
  // Frontendden gelen verileri alıyoruz
  const { appointmentId } = req.body;

  const appointment =
    await Appointment.findById(appointmentId).populate("userId");

  if (!appointment) {
    return res.status(404).json({ message: "Randevu bulunamadı!" });
  }

  const user = appointment.userId;

  const iyzicoBasketItems = appointment.services.map((service) => ({
    id: service._id.toString(),
    name: service.name,
    category1: "Berber Hizmetleri",
    itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
    price: service.price.toString(), // Appointment içindeki service arrayinden al
  }));

  const nameParts = user.name.split(" ");
  const firstName = nameParts[0];
  const lastName =
    nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Müşterisi"; // Soyadı yoksa "Müşterisi" yaz

  const clientIp =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress ||
    "85.34.78.112";

  const registrationDate = user.createdAt
    ? user.createdAt.toISOString().replace("T", " ").substring(0, 19)
    : "2023-01-01 10:10:10";

  // Iyziconun istediği formattaki obje
  const request = {
    locale: Iyzipay.LOCALE.tr,
    converstionId: appointmentId, // Siparişi takip edebilmek için acı randevuid sini verdik
    price: appointment.totalPrice,
    paidPrice: appointment.totalPrice, // İndirim falan varsa müşteriden çekilecek tutar
    currency: Iyzipay.CURRENCY.TRY,
    basketId: appointmentId,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,

    // Müşteri parayı ödediğinde iyziconun backende bildireceği adres
    callbackUrl:
      "https://thinner-stifle-unvarying.ngrok-free.dev/api/payment/callback",

    enabledInstallments: [1], // Taksitlendirme falan bizde olmayacağı için tek çekim

    // Müşteri bilgileri
    buyer: {
      id: user._id.toString(),
      name: firstName,
      surname: lastName,
      gsmNumber: user.phone || "+905555555555", // Numarası yoksa varsayılan
      email: user.email,
      identityNumber: "74300864791", // Test ortamı için zorunlu sahte TC
      lastLoginDat: registrationDate,
      registrationDate: registrationDate,
      registrationAddress: "Bursa Merkez", // Dummy adres
      ip: clientIp,
      city: "Bursa",
      country: "Turkey",
      zipCode: "16000",
    },

    // Fatura ve Teslimat
    shippingAddress: {
      contactName: user.name,
      city: "Bursa",
      country: "Turkey",
      address: "Bursa Merkez",
      zipCode: "16000",
    },
    billingAddress: {
      contactName: user.name,
      city: "Bursa",
      country: "Turkey",
      address: "Bursa Merkez",
      zipCode: "16000",
    },

    // 4. SEPET İÇERİĞİ (Berberin vereceği hizmetler)
    basketItems: iyzicoBasketItems,
  };
  const result = await new Promise((resolve, reject) => {
    // Hazır fonksiyon
    iyzipay.checkoutFormInitialize.create(request, (err, res) => {
      if (err) return reject(err); // Hata varsa asyncHandler'a fırlat
      resolve(res); // Başarılıysa datayı al
    });
  });

  res.status(200).json(result);
}); */

// Iyzico ödeme bittiğinde otomatik olarak buraya POST isteği atar
exports.paymentCallback = asyncHandler(async (req, res, next) => {
  console.log("Ödeme bitti iyzico istek attı");

  const { token } = req.body;

  if (!token) {
    return next(new CustomError("Iyzico'dan token alınamadı!", 400));
  }

  // 1. ADIM: Iyzico'ya gidip "Bu token'ın sahibi gerçekten parayı ödedi mi?" diye soruyoruz
  const request = {
    locale: Iyzipay.LOCALE.TR,
    token: token,
  };

  const result = await new Promise((resolve, reject) => {
    // checkoutForm.retrieve metodu ödemenin nihai sonucunu getirir
    iyzipay.checkoutForm.retrieve(request, (err, response) => {
      if (err) return reject(err);
      resolve(response);
    });
  });

  // 2. ADIM: Eğer ödeme cidden başarıyla çekildiyse veritabanını güncelle
  if (result.paymentStatus === "SUCCESS") {
    // Iyzico'ya ödemeyi başlatırken verdiğimiz sepet/randevu ID'sini geri alıyoruz
    const appointmentId = result.basketId;
    const iyzicoPaymentId = result.paymentId;

    if (appointmentId) {
      // Randevuyu bul ve durumunu "Onaylandı/Ödendi" olarak değiştir
      await Appointment.findByIdAndUpdate(appointmentId, {
        status: "approved",
        paymentType: "online",
        onlinePaidAmount: Number(result.paidPrice),
        iyzicoPaymentId: iyzicoPaymentId, // İade işlemleri için bu id yi db de saklamamız gerek
      });

      console.log(
        `✅ ${appointmentId} ID'li randevu başarıyla ödendi ve veritabanına işlendi!`,
      );
    }
  } else {
    console.log("❌ Ödeme başarısız veya reddedildi:", result.errorMessage);
  }

  // 3. ADIM: React Native'deki WebView (Ajanımız) bu sayfayı gördüğü an ekranı kapatacak
  res.status(200).send(`
        <!DOCTYPE html>
        <html lang="tr">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Ödeme İşleniyor</title>
        </head>
        <body style="display:flex; justify-content:center; align-items:center; height:100vh; background-color:#f0f7fc; font-family:sans-serif;">
            <h2 style="color:#2980b9;">Ödeme tamamlandı, uygulamaya yönlendiriliyorsunuz... Lütfen bekleyin.</h2>
           <script>
                // Backend'den React Native'e ödeme durumunu gönderiyoruz
                window.ReactNativeWebView.postMessage("${result.paymentStatus}");
            </script>
        </body>
        </html>
    `);
});

exports.refundInternal = asyncHandler(async (req, res, next) => {
  console.log("Expressten istek geldi");
  const { appointmentId } = req.params;

  const appointment = await Appointment.findById(appointmentId);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Para iadesi yapmak istediğinz randevu bulunamadı",
    });
  }

  // Çift tıklamaları engellemek için
  if (
    appointment.status === "cancelled" ||
    appointment.refundStatus === "processing"
  ) {
    return res.status(400).json({
      success: false,
      message: "Bu işlem zaten yapılıyor veya iptal edilmiş",
    });
  }

  // İyzicoya gitmeden önce randevunun refundstatusünü işleniyor olarak işaretledik
  // Olaki sunucu çökerse bu işlemin yarım kaldığını bilip takip edebilicez
  appointment.refundStatus = "processing";
  await appointment.save();

  // Iyzico iptal isteği
  const request = {
    locale: Iyzipay.LOCALE.TR,
    conversationId: appointmentId,
    paymentId: appointment.iyzicoPaymentId, // Ödeme anında db ye kaydettiğimiz id
    ip: "85.34.78.112",
  };

  // 1. Iyzico'ya isteği Promise ile atıp sonucu bekliyoruz
  const result = await new Promise((resolve, reject) => {
    iyzipay.cancel.create(request, (err, res) => {
      if (err) return reject(err);
      resolve(res);
    });
  });

  // 2. Artık callback cehenneminde değiliz, ana akıştayız! (asyncHandler hataları yakalayabilir)
  if (result.status !== "success") {
    console.log("Iyzicodan başarısız yanıt döndü.");
    appointment.refundStatus = "failed";
    await appointment.save();

    return res.status(400).json({
      success: false,
      message: result.errorMessage || "Iyzico Hatası",
    });
  }

  // 3. Başarılı senaryo
  console.log("Iyzicodan başarılı yanıt döndü, DB güncelleniyor.");
  appointment.status = "cancelled";
  appointment.refundStatus = "full";
  appointment.isActive = false;

  await appointment.save();

  res.status(200).json({ success: true, message: "Para iadesi başarılı" });
});

exports.refundCustomer = asyncHandler(async (req, res, next) => {
  const { appointmentId } = req.params;
  const appointment = await Appointment.findById(appointmentId);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "İade almak istediğiniz randevu bulunamadı",
    });
  }

  if (appointment.userId.toString() !== req.user.id.toString()) {
    return res.status(403).json({ success: false, message: "Yetkisiz erişim" });
  }

  // İyzicoya gitmeden önce randevunun refundstatusünü işleniyor olarak işaretledik
  // Olaki sunucu çökerse bu işlemin yarım kaldığını bilip takip edebilicez
  appointment.refundStatus = "processing";
  await appointment.save();

  const request = {
    locale: Iyzipay.LOCALE.TR,
    conversationId: appointmentId,
    paymentId: appointment.iyzicoPaymentId,
    ip: "85.34.78.112",
  };
  // 1. Iyzico'ya isteği Promise ile atıp sonucu bekliyoruz
  const result = await new Promise((resolve, reject) => {
    iyzipay.cancel.create(request, (err, res) => {
      if (err) return reject(err);
      resolve(res);
    });
  });

  // 2. Artık callback cehenneminde değiliz, ana akıştayız! (asyncHandler hataları yakalayabilir)
  if (result.status !== "success") {
    console.log("Iyzicodan başarısız yanıt döndü.");
    appointment.refundStatus = "failed";
    await appointment.save();

    return res.status(400).json({
      success: false,
      message: result.errorMessage || "Iyzico Hatası",
    });
  }

  // 3. Başarılı senaryo
  console.log("Iyzicodan başarılı yanıt döndü, DB güncelleniyor.");
  appointment.status = "cancelled";
  appointment.refundStatus = "full";
  appointment.isActive = false;

  await appointment.save();

  res.status(200).json({ success: true, message: "Para iadesi başarılı" });
});
