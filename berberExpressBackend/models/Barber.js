const mongoose = require("mongoose");

//Berberin kimlik kartı
const BarberSchema = new mongoose.Schema({
  name: { type: String, required: true }, //İsim zorunlu
  location: {
    // GeoJSON formatında konum bilgisi
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number], // [longitude, latitude] Mongodb boylam enlem formatında saklar
      required: true,
    },
  },
  address: {
    city: { type: String, required: true }, //Şehir
    district: { type: String, required: true }, //İlçe
    fullAddress: { type: String, required: true }, //Tam adres
  },
  workingHours: {
    open: { type: String, default: "09:00" }, // Açılış saati
    close: { type: String, default: "19:00" }, // Kapanış saati
  },
  rating: Number,
  image: String, // Url veya dosya yolu
  inviteCode: String, //Davet kodu
  claimed: { type: Boolean, default: false }, //Berberin hesabının doğrulanıp doğrulanmadığını gösterir
});

BarberSchema.index({ location: "2dsphere" }); //Konum tabanlı sorgular için 2dsphere indexi oluşturur

module.exports = mongoose.model("Barber", BarberSchema);
