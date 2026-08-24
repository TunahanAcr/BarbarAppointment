const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const { protectInternal } = require("../middleware/protectInternal");
const auth = require("../middleware/auth");

router.post("/initialize", paymentController.initializePayment);

// İyziconun istek atacağı api
router.post("/callback", paymentController.paymentCallback);

// İade isteği
router.post(
  "/refund/:appointmentId",
  protectInternal,
  paymentController.refundInternal,
);

router.post(
  "/refund-customer/:appointmentId",
  auth,
  paymentController.refundCustomer,
);

module.exports = router;
