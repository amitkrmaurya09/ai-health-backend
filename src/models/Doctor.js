const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  specialty: String,
  experience: String,
  fees: Number,
  phone: String,
  location: String,
  availability: String,

  rating: {
    type: Number,
    default: 4.5
  }

}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);