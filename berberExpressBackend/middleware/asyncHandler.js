const asyncHandler = (fn) => {
  return (req, res, next) => {
    // Fonksiyonu çalıştır hata çıkarsa catch ile yakala ve next ile error handler'a gönder
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
