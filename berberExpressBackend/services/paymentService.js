// services/paymentService.js
const iyzipay = require("../utils/iyzipay");
const Iyzipay = require("iyzipay");
const CustomError = require("../utils/CustomError");

// Bu fonksiyon req/res bilmez, sadece veri alır ve sonuç döner.
exports.generateIyzicoUrl = async (appointment, user, clientIp) => {
  console.log("Randevu Detayları:", appointment);
  console.log("Kullanıcı Detayları:", user);
  console.log("Client IP:", clientIp);
  const iyzicoBasketItems = appointment.services.map((service) => ({
    id: service._id.toString(),
    name: service.name,
    category1: "Berber Hizmetleri",
    itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
    price: service.price.toString(),
  }));

  const nameParts = user.name.split(" ");
  const firstName = nameParts[0];
  const lastName =
    nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Müşterisi";

  const registrationDate = user.createdAt
    ? user.createdAt.toISOString().replace("T", " ").substring(0, 19)
    : "2023-01-01 10:10:10";

  const request = {
    locale: Iyzipay.LOCALE.tr,
    conversationId: appointment._id.toString(),
    price: appointment.totalPrice.toString(),
    paidPrice: appointment.totalPrice.toString(),
    currency: Iyzipay.CURRENCY.TRY,
    basketId: appointment._id.toString(),
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    callbackUrl:
      "https://thinner-stifle-unvarying.ngrok-free.dev/api/payment/callback",
    enabledInstallments: [1],
    buyer: {
      id: user.id.toString(),
      name: firstName,
      surname: lastName,
      gsmNumber: user.phone || "+905555555555",
      email: user.email,
      identityNumber: "74300864791",
      lastLoginDate: registrationDate,
      registrationDate: registrationDate,
      registrationAddress: "Bursa Merkez",
      ip: clientIp,
      city: "Bursa",
      country: "Turkey",
      zipCode: "16000",
    },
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
    basketItems: iyzicoBasketItems,
  };

  const result = await new Promise((resolve, reject) => {
    iyzipay.checkoutFormInitialize.create(request, (err, res) => {
      if (err) return reject(new CustomError("İyzico bağlantı hatası", 500));
      resolve(res);
    });
  });

  if (result.status === "failure") {
    throw new CustomError(`İyzico Hatası: ${result.errorMessage}`, 400);
  }

  return result.paymentPageUrl; // Sadece URL'i döndürüyoruz!
};
