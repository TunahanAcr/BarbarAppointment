const asyncHandler = (fn) => {
  return (req, res, next) => {
    // Fonksiyonu çalıştır hata çıkarsa catch ile yakala ve next ile error handler'a gönder
    // Promise resolve olaki gelen fn fonksiyonu async olmayan bir fonksiyonsa catch olmayacağı için ne gelirse gelsin promise döndürür ve catch çalışır
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
