const Barber = require("../models/Barber");
const Service = require("../models/Service");

// Bütün berberleri getir anasayfa için
exports.getAllBarbers = async (req, res) => {
  try {
    const barbers = await Barber.aggregate([
      {
        $lookup: {
          from: "services",
          localField: "_id",
          foreignField: "barberId",
          as: "services",
        },
      },
    ]);
    res.json(barbers);
  } catch (err) {
    res.status(500).json({ message: "Sunucu Hatası" });
  }
};

// Berber detay sayfası
exports.getBarberById = async (req, res) => {
  try {
    const { barberId } = req.params;
    const services = await Service.find({ barberId });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: "Geçersiz ID" });
  }
};

exports.getNearbyBarbers = async (req, res) => {
  try {
    console.log("Nearby Barbers Endpoint Called");
    const { latitude, longitude, radius } = req.query;

    if (!latitude || !longitude || !radius) {
      return res.status(400).json({ message: "Eksik parametreler" });
    }

    const distanceInMeters = radius ? parseFloat(radius) * 1000 : 10000; // Varsayılan olarak 10 km
    console.log("Kullanıcı Konumu:", latitude, longitude);
    console.log("Arama Mesafesi (metre):", distanceInMeters);

    // Pipeline kullanarak berberleri konuma göre filtrele ve mesafeyi hesapla
    const nearbyBarbers = await Barber.aggregate([
      {
        // GeoNear coğrafi arama yapar ve mesafeyi hesaplar
        $geoNear: {
          near: {
            // Neye göre arama yapılacak
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          distanceField: "calculatedDistance",
          maxDistance: distanceInMeters, // Arama mesafesi (metre cinsinden)
          spherical: true, // 3D mesafe hesaplaması yapar
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: nearbyBarbers.length,
      data: nearbyBarbers,
    });
  } catch (err) {
    console.log("Hata:", err);
    res.status(500).json({ message: "Sunucu Hatası" });
  }
};
