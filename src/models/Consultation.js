const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  symptoms: [String],

  aiDiagnosis: String,

  urgencyLevel: String,

  status: {
    type: String,
    enum: ['pending', 'accepted', 'completed', 'paid'],
    default: 'pending'
  },

  fee: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

module.exports = mongoose.model('Consultation', consultationSchema);