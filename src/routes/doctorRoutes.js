const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { protect } = require('../middleware/auth'); // ✅ FIX

router.post('/update-profile', protect, doctorController.updateDoctorProfile);
router.get('/all', doctorController.getAllDoctors);
router.get('/me', protect, doctorController.getMyDoctorProfile);

module.exports = router;