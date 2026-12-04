const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Barber = require("./models/Barber");

dotenv.config(); // .env dosyasını oku

// Veritabanına Bağlan
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("🌱 Tohumlama Başladı..."))
  .catch((err) => console.log(err));

const seedData = async () => {
  try {
    // 1. Önce eski verileri temizle
    await Barber.deleteMany({});
    console.log("🧹 Eski veriler temizlendi.");

    // --- BERBER 1: MAKAS SANAT ---
    await Barber.create({
      name: "Makas Sanat",
      location: {
        type: "Point",
        coordinates: [29.064, 40.1825],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.8,
      image:
        "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "MAKAS2024",
      claimed: false,
      services: [
        { name: "Saç Kesimi", price: 250, duration: "30 dk" },
        { name: "Sakal Tıraşı", price: 150, duration: "15 dk" },
        { name: "Damat Tıraşı", price: 1500, duration: "2 saat" },
        { name: "Saç Boyama", price: 800, duration: "1 saat" },
      ],
    });
    console.log("✅ Makas Sanat Eklendi");

    // --- BERBER 2: HIZIR BERBER ---
    await Barber.create({
      name: "Hızır Berber Salonu",
      location: {
        type: "Point",
        coordinates: [28.955, 40.2185],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.2,
      image:
        "https://images.unsplash.com/photo-1503951914875-befbb71334d7?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "MAKAS2025",
      claimed: false,
      services: [
        { name: "Saç Kesimi", price: 150, duration: "25 dk" },
        { name: "Sakal Tıraşı", price: 80, duration: "10 dk" },
        { name: "Ense Tıraşı", price: 50, duration: "5 dk" },
      ],
    });
    console.log("✅ Hızır Berber Eklendi");

    // --- BERBER 3: SALON ELITE ---
    await Barber.create({
      name: "Salon Elite VIP",
      location: {
        type: "Point",
        coordinates: [29.085, 40.1765],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.9,
      image:
        "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "ELITE2024",
      claimed: false,
      services: [
        { name: "VIP Saç Tasarım", price: 500, duration: "45 dk" },
        { name: "Cilt Bakımı & Maske", price: 400, duration: "30 dk" },
        { name: "Keratin Bakım", price: 1200, duration: "1 saat" },
      ],
    });
    console.log("✅ Salon Elite Eklendi");

    // --- BERBER 4: KARDEŞLER KUAFÖR ---
    await Barber.create({
      name: "Kardeşler Erkek Kuaförü",
      location: {
        type: "Point",
        coordinates: [28.918, 40.214],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.0,
      image:
        "https://images.unsplash.com/photo-1599351431202-6e0c051dd415?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "KARDEŞLER2024",
      claimed: false,
      services: [
        { name: "Saç & Sakal", price: 200, duration: "40 dk" },
        { name: "Çocuk Tıraşı", price: 100, duration: "20 dk" },
      ],
    });
    console.log("✅ Kardeşler Kuaför Eklendi");

    // --- BERBER 5: BARBER CLUB ---
    await Barber.create({
      name: "The Barber Club",
      location: {
        type: "Point",
        coordinates: [29.055, 40.252],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.7,
      image:
        "https://images.unsplash.com/photo-1605497788044-5a32c7078486?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "BARBERCLUB2024",
      claimed: false,
      services: [
        { name: "Modern Kesim", price: 400, duration: "45 dk" },
        { name: "Amerikan Tıraşı", price: 350, duration: "30 dk" },
        { name: "Saç Düzleştirme", price: 600, duration: "45 dk" },
      ],
    });
    console.log("✅ Barber Club Eklendi");

    // --- BERBER 6: EFSANE SAÇ TASARIM ---
    await Barber.create({
      name: "Efsane Saç Tasarım",
      location: {
        type: "Point",
        coordinates: [28.846, 40.228],
      },
      address: {
        city: "Bursa",
        district: "Osmangazi",
        fullAddress: "Atatürk Caddesi No:123, Osmangazi, Bursa",
      },
      workingHours: { open: "09:00", close: "19:00" },
      rating: 4.5,
      image:
        "https://images.unsplash.com/photo-1593702295094-aea8c5c13d7b?q=80&w=1000&auto=format&fit=crop",
      inviteCode: "EFSANE2024",
      claimed: false,
      services: [
        { name: "Saç Kesimi", price: 250, duration: "30 dk" },
        { name: "Sakal Şekillendirme", price: 150, duration: "20 dk" },
      ],
    });
    console.log("✅ Efsane Saç Tasarım Eklendi");

    console.log("🏁 TÜM TOHUMLAMA BAŞARIYLA BİTTİ!");
    process.exit();
  } catch (error) {
    console.error("Hata:", error);
    process.exit(1);
  }
};

seedData();
