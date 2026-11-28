const express = require('express');
const router = express.Router();
const publicCheckInController = require('../controllers/publicCheckInController');

// Public routes (no authentication required) for student self-check-in via QR / Portal
router.get('/courses', publicCheckInController.getPublicCoursesAndSessions);
router.get('/verify', publicCheckInController.verifySessionForCheckIn);
router.get('/course/:courseId/students', publicCheckInController.getCourseStudentsForCheckIn);
router.post('/submit', publicCheckInController.submitPublicCheckIn);

module.exports = router;
