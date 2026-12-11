const CustomError = require("../utils/CustomError");

const errorHandler = (err, req, res, next) => {
  // Eğer hata CustomErrordan türemediyse onu CustomError olarak sar
  let customError = err;

  if (err.name === "CastError") {
    const message = `Geçersiz ID: ${err.value}`;
    customError = new CustomError(message, 400);
  }

  if (err.code === 11000) {
    const message = `Bu bilgiler zaten kullanımda. Lütfen farklı bilgiler girin.`;
    customError = new CustomError(message, 400);
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    customError = new CustomError(message, 400);
  }

  // instanceof operatörü ile err nesnesinin CustomError sınıfından türetilip türetilmediğini kontrol ediyoruz. Eğer türetilmemişse, yeni bir CustomError nesnesi oluşturuyoruz ve err nesnesinin message ve statusCode özelliklerini kullanıyoruz. Eğer err nesnesinde bu özellikler yoksa, varsayılan olarak "Sunucu Hatası" mesajını ve 500 durum kodunu kullanıyoruz.
  if (!(customError instanceof CustomError)) {
    customError = new CustomError(
      err.message || "Sunucu Hatası",
      err.statusCode || 500,
    );
  }

  res.status(customError.statusCode || 500).json({
    success: false,
    message: customError.message,
    stack:
      process.env.NODE_ENV === "development" ? customError.stack : undefined,
  });
};

module.exports = errorHandler;
