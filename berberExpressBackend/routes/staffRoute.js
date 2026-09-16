const express = require("express");
const router = express.Router();
const { getBarberStaffForCustomer } = require("../controllers/staffController");

router.get("/barber/:barberId", getBarberStaffForCustomer);

module.exports = router;
