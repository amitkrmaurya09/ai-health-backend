// src/models/Prediction.js
const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  symptoms: [{
    type: String,
    required: true
  }],
  additionalInfo: {
    age: {
      type: Number,
      min: 1,
      max: 120
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },
    duration: {
      type: String,
      enum: ['less-than-a-day', '1-3-days', '3-7-days', '1-2-weeks', 'more-than-2-weeks']
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe']
    }
  },
  predictions: [{
    disease: {
      type: String,
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    symptoms: [String]
  }],
  recommendations: [String],
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for user predictions
predictionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Prediction', predictionSchema);