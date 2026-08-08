const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { updateSchema } = require("../validation");
const asyncHandler = require("../middleware/asyncHandler");

const FAKE_HASH =
  "$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGLcZEiGDMVr5yUP1KUOYTa";

//Kullanıcı Bilgilerini Güncelle
exports.updateUserInfo = asyncHandler(async (req, res) => {
  //Güncelleme Kuralları
  const { error } = updateSchema.validate(req.body);
  if (error) {
    const errorMessages = error.details.map((detail) => detail.message);
    return res
      .status(400)
      .json({ message: "Veri Hatası", errors: errorMessages });
  }

  const userId = req.user.id; //Token dan kullanıcı id sini al
  const { name, email } = req.body; //Güncellenecek veriler

  let updateData = {};

  if (name) {
    updateData.name = name;
  }

  if (email) {
    updateData.email = email;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    updateData,
    { new: true }, //Güncelennmiş halini bana geri döndür
  ).select("-password -__v"); //Şifre ve __v alanlarını döndürme

  res.json({ message: "Kullanıcı bilgileri güncellendi", user: updatedUser });
});

//Favorilere Berber Ekleme Çıkarma
exports.toggleFavorite = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { barberId } = req.body;

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: " Kullanucı bulunamadu" });
  }

  //Favorilerde var mı kontrol et
  //User.favorites içinde barberId var mı diye bak toString ile ObjectId yi stringe çeviriyoruz

  const favoriteStrings = user.favorites.flatMap((favId) => favId.toString());

  if (favoriteStrings.includes(barberId)) {
    //Eğer favori ise kaldır
    user.favorites = user.favorites.filter(
      (favId) => favId.toString() !== barberId,
    );
  } else {
    //Eğer favori değilse ekle
    user.favorites.push(barberId); //Mongoose string i otomatik ObjectId ye çevirir
  }

  await user.save();

  res.json({
    message: "Favori durumu güncellendi",
    favorites: user.favorites,
  });
});

exports.getUserFavorites = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const user = await User.findById(userId).populate("favorites");

  if (!user) {
    return res.status(404).json({ message: "Kullanıcı bulunamadı" });
  }

  res.status(200).json({ favorites: user.favorites });
});
