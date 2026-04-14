const Doctor = require('../models/Doctor');

exports.updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const updated = await Doctor.findByIdAndUpdate(
      doctor._id,
      req.body,
      { new: true }
    );

    res.json({ success: true, data: updated });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('userId', 'name email');

    res.json({ success: true, data: doctors });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });

    res.json({
      success: true,
      data: doctor
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};