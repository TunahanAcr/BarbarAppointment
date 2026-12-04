const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createReview,
  getBarberReviews,
} = require("../controllers/reviewController");

router.post("/", auth, createReview);
router.get("/barber/:barberId", getBarberReviews);

module.exports = router;
