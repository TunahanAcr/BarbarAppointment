// Staff Modeli kendi randevusu, kendi puanı ve bilgileri olan bir model olduğu için barber modelinden ayrı bir model olarak tasarlandı. Bu sayede her berberin birden fazla çalışanı olabilir ve her çalışanın kendi randevuları, puanları ve bilgileri olur.
const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema({
  berberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Barber",
    required: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
  },
  Rating: {
    type: Number,
    default: 0,
  },
  ReviewCount: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("Staff", staffSchema, "staffs");
