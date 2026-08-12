const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

router.post("/initialize", paymentController.initializePayment);

// İyziconun istek atacağı api
router.post("/callback", paymentController.paymentCallback);

module.exports = router;
