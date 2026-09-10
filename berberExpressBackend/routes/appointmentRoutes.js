const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");
const auth = require("../middleware/auth");

// 1. STATİK ROUTE'LAR (Önce bunları yazıyoruz ki takılmadan geçsinler)
router.post("/", auth, appointmentController.createAppointment);
router.get("/my-appointments", auth, appointmentController.getMyAppointments);
router.post("/availability", appointmentController.getAvailability);

// 2. DİNAMİK ROUTE'LAR (Parametre alanlar her zaman en altta durmalı)
router.get("/:id", auth, appointmentController.getAppointmentById);
router.put("/cancel/:id", auth, appointmentController.cancelAppointment);

module.exports = router;

module.exports = router;
