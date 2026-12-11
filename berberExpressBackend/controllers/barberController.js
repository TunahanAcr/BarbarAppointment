const Barber = require("../models/Barber");
const asyncHandler = require("../middleware/asyncHandler");

// Bütün berberleri getir anasayfa için

exports.getAllBarbers = asyncHandler(async (req, res) => {
  console.log("Metot tetiklendi");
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
});

// Berber Servicesini getir
// Bu zaten bir vitrin verisi olduğu için berberid sini paramstan alıyoruz idor oluşmaz
exports.getBarberById = asyncHandler(async (req, res) => {
  console.log("Berber Hizmetlerini Getirme İsteği Alındı");
  const { barberId } = req.params;

  // Berberin hizmetlerini getir default gelen berberin objectid sini getirme
  const services = await Barber.findById(barberId)
    .select("services -_id")
    .lean();

  if (!services) {
    return res.status(404).json({ message: "Berberin hizmetleri bulunamadı" });
  }

  console.log("Berber Hizmetleri:", services);

  // Frontendde süslü parantez olmadan sadece array olarak gelsin diye services.services yaptık
  res.json(services.services);
});

// Yakındaki berberleri getir
exports.getNearbyBarbers = asyncHandler(async (req, res) => {
  console.log("Yakındaki Berberleri Getirme İsteği Alındı");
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
    // Bu sorgu için services alanını projekte etme, yani sadece berber bilgilerini getir ve services alanını hariç tut
    {
      $project: {
        services: 0, // Bu alanı hariç tut, yani services alanını getirme
      },
    },
  ]);

  console.log("Gelen data:", nearbyBarbers);

  res.status(200).json({
    success: true,
    count: nearbyBarbers.length,
    data: nearbyBarbers,
  });
});
