const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const { protectInternal } = require("../middleware/protectInternal");

router.post("/initialize", paymentController.initializePayment);

// İyziconun istek atacağı api
router.post("/callback", paymentController.paymentCallback);

// İade isteği
router.post(
  "/refund/:appointmentId",
  protectInternal,
  paymentController.refundInternal,
);

module.exports = router;
