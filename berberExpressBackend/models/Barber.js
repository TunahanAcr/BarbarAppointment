const mongoose = require("mongoose");

// 1. Hizmet Şemasını normal bir obje gibi tanımlıyoruz (Model yapmıyoruz!) Subdocument olarak gömülecek
// Normal bir array yerine schema kullanmamızın sebebi, normal array kullansak güncelleme işlemlerinde bir barber ve service id si geldi diyelim o servicei bulmak için loop atmak zorunda kalırız. Ama schema kullandığımızda mongoose bize otomatik olarak her service için bir _id atayacak ve bu sayede update işlemlerinde çok işimize yarayacak.
// barber.services.id(hizmetId) şeklinde direkt o hizmeti bulabileceğiz ve güncelleme işlemlerini kolayca yapabileceğiz.
// Ayrıca schema kullanmak bize validation ve default değerler gibi özellikleri de sunuyor.
const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String, required: true },
});
// Not: Mongoose array içindeki bu alt-şemalara (subdocument) otomatik olarak
// kendine has bir _id atayacaktır, bu da update işlemlerinde çok işine yarar.

// 2. Ana Berber Şeması
const BarberSchema = new mongoose.Schema({
  name: { type: String, required: true },

  // Hizmetleri Dizi (Array) olarak GÖMÜYORUZ
  services: [ServiceSchema],

  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true },
  },
  address: {
    city: { type: String, required: true },
    district: { type: String, required: true },
    fullAddress: { type: String, required: true },
  },
  workingHours: {
    open: { type: String, default: "09:00" },
    close: { type: String, default: "19:00" },
  },
  rating: Number,
  reviewCount: Number,
  image: String,
  inviteCode: String,
  claimed: { type: Boolean, default: false },
});

BarberSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Barber", BarberSchema);
