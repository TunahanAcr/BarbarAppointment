const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config(); //.env dosyasını okumak için
const app = express();

const barberRoutes = require("./routes/barberRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const initializePaymentRoutes = require("./routes/initializePaymentRoutes");
const errorHandler = require("./middleware/errorHandler");
const staffRoutes = require("./routes/staffRoute");

//Middleware
app.use(cors()); //Şimdilik her isteğe izin ver
app.use(express.json()); //Gelen string verileri json olarak oku
app.use(express.urlencoded({ extended: true })); // Iyzico'nun form POST'u için ŞART

//MONGODB BAĞLANTISI
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Veritabanına bağlandı"))
  .catch((err) => console.log("Bağlantı HATASI", err));

app.use("/api/barbers", barberRoutes);

app.use("/api/appointments", appointmentRoutes);

app.use("/api/users", userRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/payment", initializePaymentRoutes);

app.use("/api/staffs", staffRoutes);

//Hata yakalama middleware'i
// asynchandler hata yakalarsa nextin içine yazar expresste normalde middlewareler 3 parametre alır 4 olunca express direkt 4 parametreli middleware'i hata yakalama middleware'i olarak algılar ve buraya düşer
app.use(errorHandler);

//Sunucuyu Başlat
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor `);
});
