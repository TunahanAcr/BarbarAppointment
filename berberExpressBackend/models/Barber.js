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
  rating: Number,
  image: String, // Url veya dosya yolu
  inviteCode: String, //Davet kodu
  claimed: { type: Boolean, default: false }, //Berberin hesabının doğrulanıp doğrulanmadığını gösterir
});

BarberSchema.index({ location: "2dsphere" }); //Konum tabanlı sorgular için 2dsphere indexi oluşturur

module.exports = mongoose.model("Barber", BarberSchema);
