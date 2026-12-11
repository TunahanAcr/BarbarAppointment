// Gelen istekler ilk buraya düşer ve buradan ilgili controller fonksiyonlarına yönlendirilir.

const express = require("express");
const router = express.Router();
const {
  getNearbyBarbers,
  getAllBarbers,
  getBarberById,
} = require("../controllers/barberController");

router.get("/nearby", getNearbyBarbers);
router.get("/:barberId", getBarberById);
router.get("/", getAllBarbers);

module.exports = router;
