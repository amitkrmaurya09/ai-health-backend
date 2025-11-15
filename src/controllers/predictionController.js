// src/controllers/predictionController.js
const Prediction = require('../models/Prediction');
const User = require('../models/User');

// Disease database (in production, this would come from a medical database)
const diseaseDatabase = [
  {
    name: 'Common Cold',
    symptoms: ['Fever', 'Cough', 'Runny Nose', 'Sore Throat', 'Sneezing'],
    confidence: 85
  },
  {
    name: 'Flu',
    symptoms: ['Fever', 'Fatigue', 'Cough', 'Body Aches', 'Headache'],
    confidence: 90
  },
  {
    name: 'COVID-19',
    symptoms: ['Fever', 'Cough', 'Shortness of Breath', 'Fatigue', 'Loss of Taste'],
    confidence: 95
  },
  {
    name: 'Allergy',
    symptoms: ['Sneezing', 'Runny Nose', 'Itching', 'Rash', 'Watery Eyes'],
    confidence: 80
  },
  {
    name: 'Migraine',
    symptoms: ['Headache', 'Nausea', 'Dizziness', 'Sensitivity to Light'],
    confidence: 85
  },
  {
    name: 'Food Poisoning',
    symptoms: ['Nausea', 'Vomiting', 'Diarrhea', 'Abdominal Pain'],
    confidence: 88
  },
  {
    name: 'Strep Throat',
    symptoms: ['Sore Throat', 'Fever', 'Difficulty Swallowing'],
    confidence: 82
  },
  {
    name: 'Bronchitis',
    symptoms: ['Cough', 'Chest Pain', 'Shortness of Breath', 'Fatigue'],
    confidence: 78
  }
];

// Get recommendations based on disease
const getRecommendations = (disease) => {
  const recommendations = {
    'Common Cold': [
      'Rest and stay hydrated',
      'Use over-the-counter cold medications',
      'Gargle with warm salt water',
      'Use a humidifier'
    ],
    'Flu': [
      'Get plenty of rest',
      'Stay hydrated with fluids',
      'Take antiviral medications if prescribed',
      'Consider flu vaccine annually'
    ],
    'COVID-19': [
      'Isolate immediately',
      'Get tested for COVID-19',
      'Monitor oxygen levels',
      'Seek medical attention if symptoms worsen'
    ],
    'Allergy': [
      'Avoid allergens',
      'Take antihistamines',
      'Use nasal sprays',
      'Keep windows closed during high pollen'
    ],
    'Migraine': [
      'Rest in a dark, quiet room',
      'Apply cold compress to head',
      'Take prescribed medications',
      'Avoid triggers like stress and certain foods'
    ],
    'Food Poisoning': [
      'Stay hydrated',
      'Eat bland foods',
      'Avoid dairy and caffeine',
      'Seek medical help if severe'
    ],
    'default': [
      'Consult a healthcare provider',
      'Monitor symptoms closely',
      'Get adequate rest',
      'Stay hydrated'
    ]
  };

  return recommendations[disease] || recommendations.default;
};

// Create new prediction
exports.createPrediction = async (req, res) => {
  try {
    const { symptoms, additionalInfo } = req.body;

    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one symptom is required'
      });
    }

    // Match symptoms with diseases
    const matches = diseaseDatabase.map(disease => {
      const matchCount = disease.symptoms.filter(s => 
        symptoms.some(userSymptom => 
          userSymptom.toLowerCase().includes(s.toLowerCase()) ||
          s.toLowerCase().includes(userSymptom.toLowerCase())
        )
      ).length;
      
      const confidence = Math.round((matchCount / symptoms.length) * 100);
      
      return {
        disease: disease.name,
        confidence: Math.min(confidence, 95), // Cap at 95%
        symptoms: disease.symptoms
      };
    }).filter(d => d.confidence > 0);

    // Sort by confidence
    matches.sort((a, b) => b.confidence - a.confidence);

    // Get recommendations for top prediction
    const recommendations = matches.length > 0 
      ? getRecommendations(matches[0].disease)
      : getRecommendations('default');

    // Create prediction record
    const prediction = await Prediction.create({
      user: req.user._id,
      symptoms,
      additionalInfo,
      predictions: matches.slice(0, 3), // Top 3 predictions
      recommendations
    });

    // Update user's prediction count
    await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { predictionCount: 1 } }
    );

    res.status(201).json({
      success: true,
      message: 'Prediction completed successfully',
      data: {
        prediction: {
          id: prediction._id,
          symptoms: prediction.symptoms,
          predictions: prediction.predictions,
          recommendations: prediction.recommendations,
          createdAt: prediction.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Prediction failed',
      error: error.message
    });
  }
};

// Get prediction history
exports.getHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const predictions = await Prediction.find({ 
      user: req.user._id,
      isArchived: false 
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('symptoms predictions createdAt recommendations');

    const total = await Prediction.countDocuments({ 
      user: req.user._id,
      isArchived: false 
    });

    res.status(200).json({
      success: true,
      data: {
        predictions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get prediction history',
      error: error.message
    });
  }
};

// Get single prediction
exports.getPrediction = async (req, res) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        prediction
      }
    });
  } catch (error) {
    console.error('Get prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get prediction',
      error: error.message
    });
  }
};

// Delete prediction
exports.deletePrediction = async (req, res) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    await Prediction.findByIdAndDelete(req.params.id);

    // Update user's prediction count
    await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { predictionCount: -1 } }
    );

    res.status(200).json({
      success: true,
      message: 'Prediction deleted successfully'
    });
  } catch (error) {
    console.error('Delete prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete prediction',
      error: error.message
    });
  }
};

// Archive prediction
exports.archivePrediction = async (req, res) => {
  try {
    const prediction = await Prediction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    prediction.isArchived = true;
    await prediction.save();

    res.status(200).json({
      success: true,
      message: 'Prediction archived successfully'
    });
  } catch (error) {
    console.error('Archive prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to archive prediction',
      error: error.message
    });
  }
};