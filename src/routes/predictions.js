const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');
const predictionController = require('../controllers/predictionController');

const validatePrediction = [
  body('symptoms')
    .isArray({ min: 1 })
    .withMessage('At least one symptom is required'),

  body('symptoms.*')
    .trim()
    .notEmpty()
    .withMessage('Symptom cannot be empty'),

  body('additionalInfo.age')
    .optional()
    .isInt({ min: 1, max: 120 })
    .withMessage('Age must be between 1 and 120'),

  handleValidationErrors
];

// Protect all prediction routes
router.use(protect);

// Routes
router.post('/', validatePrediction, predictionController.createPrediction);
router.get('/history', predictionController.getHistory);
router.get('/:id', predictionController.getPrediction);
router.delete('/:id', predictionController.deletePrediction);
router.patch('/:id/archive', predictionController.archivePrediction);

module.exports = router;   // ✔ CORRECT
