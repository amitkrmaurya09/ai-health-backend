const express = require('express');
const router = express.Router();
const controller = require('../controllers/consultationController');
const { protect } = require('../middleware/auth');

router.post('/create', protect, controller.createConsultation);
router.get('/doctor', protect, controller.getDoctorConsultations);
router.patch('/:id', protect, controller.updateStatus);

module.exports = router;