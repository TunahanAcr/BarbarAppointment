const iyzipay = require("../utils/iyzipay"); // Kendi oluşturduğum ayar dosyası
const Iyzipay = require("iyzipay");
const asyncHandler = require("../middleware/asyncHandler");
const Appointment = require("../models/Appointment");

exports.initializePayment = asyncHandler(async (req, res) => {
  // Frontendden gelen verileri alıyoruz
  const { appointmentId } = req.body;

  console.log("RANDEVU ID", appointmentId);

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
    price: appointment.totalPrice.toString(), // Backend'in kendi hesapladığı, veritabanına yazdığı GÜVENLİ fiyat!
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
    basketId: "B" + appointmentId,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,

    // Müşteri parayı ödediğinde iyziconun bildireceği adres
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
    iyzipay.checkoutFormInitialize.create(request, (err, res) => {
      if (err) return reject(err); // Hata varsa asyncHandler'a fırlat
      resolve(res); // Başarılıysa datayı al
    });
  });

  res.status(200).json(result);
});

exports.paymentCallback = asyncHandler(async (req, res) => {
  // Iyzico ödeme formunu dolduran müşteriyi buraya POST isteğiyle yönlendirir
  const { token } = req.body;

  if (!token) {
    return res.status(400).send("Token alınamadı!");
  }

  console.log("IYZICO'DAN GELEN TOKEN:", token);
  // İleride bu token ile veritabanındaki randevuyu "Ödendi" yapacağız!

  // WebView'ın kapanması ve uygulamanın bunu anlaması için ekrana basit bir HTML basıyoruz
  res.status(200).send(`
        
        
        Ödeme Başarılı
        
            Ödeme işleniyor... Lütfen bekleyin.
        
        
    `);
});
