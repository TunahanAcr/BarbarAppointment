// Gelen istekler ilk buraya düşer ve buradan ilgili controller fonksiyonlarına yönlendirilir.

const express = require("express");
const router = express.Router();
const {
  getNearbyBarbers,
  getAllBarbers,
  getBarberById,
} = require("../controllers/barberController");

router.get("/nearby", getNearbyBarbers);
// Deneme amaçlı router.get("/", getAllBarbers);
router.get("/:barberId", getBarberById);

module.exports = router;
