const Consultation = require('../models/Consultation');
const User = require('../models/User');

// 🟢 Create consultation (Book Now)
exports.createConsultation = async (req, res) => {
  try {
    const { doctorId, symptoms, aiDiagnosis, urgencyLevel } = req.body;

    const doctor = await User.findById(doctorId);

    const consultation = await Consultation.create({
      patientId: req.user._id,
      doctorId,
      symptoms,
      aiDiagnosis,
      urgencyLevel,
      fee: doctor.consultationFee
    });

    res.status(201).json({
      success: true,
      data: consultation
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// 🟢 Doctor view requests
exports.getDoctorConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find({ doctorId: req.user._id })
      .populate('patientId', 'name email');

    res.json({ success: true, data: consultations });

  } catch (error) {
    res.status(500).json({ success: false });
  }
};


// 🟢 Update status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const consultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({ success: true, data: consultation });

  } catch (error) {
    res.status(500).json({ success: false });
  }
};