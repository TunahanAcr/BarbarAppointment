const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true, // Her randevu için yalnızca bir inceleme olmasını sağlar
    },

    // Berberin adını da gömüyoruz ki populate yapmaya gerek kalmadan direkt burdan çekelim berber adını
    barber: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Barber",
        required: true,
      },
      name: { String, required: true },
    },

    // Yorumu kime yaptı
    // Aynı şekilde ustanın adını da tutuyoruz
    staff: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Staff",
        required: true,
      },
      name: { String, required: true },
    },

    // Yorumu kim yaptı
    user: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      name: { String, required: true },
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    tags: [
      {
        type: String,
        enum: [
          "Temiz ve Hijyenik",
          "Hoş Sohbet",
          "Tam Vaktinde",
          "Mükemmel Kesim",
          "Güleryüzlü",
          "İstediğim Gibi Olmadı",
        ],
      },
    ],

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);

// Yorumları barberId sine göre küçükten büyüğe sırala ve grupla
// Sonra her berberin kendi içindeki yorumları en yeniden en eskiye sırala
reviewSchema.index({ "barber.id": 1, status: 1, createdAt: -1 });
reviewSchema.index({ "staff.id": 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
