const Staff = require("../models/Staff");
const asyncHandler = require("../middleware/asyncHandler");

exports.getBarberStaffForCustomer = asyncHandler(async (req, res, next) => {
  const { barberId } = req.params;

  const activeStaff = await Staff.find({
    barberId: barberId,
    isActive: true,
    isDeleted: false,
  }).select("-isDeleted");

  res.status(200).json({
    success: true,
    count: activeStaff.length,
    data: activeStaff,
  });
});
