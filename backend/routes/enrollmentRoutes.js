const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

const {createEnrollment, getAllEnrollments, getEnrollmentById, updateEnrollment, deleteEnrollment} = require('../controllers/enrollmentController');

router.post('/createEnrollment', authMiddleware, authorizeRole('student'), createEnrollment);

router.get('/getAllEnrollments', authMiddleware, authorizeRole('student','educator'), getAllEnrollments);

router.get('/getEnrollmentById/:id', authMiddleware, authorizeRole('admin','student'), getEnrollmentById);

router.patch('/updateEnrollment/:id', authMiddleware, authorizeRole('student'), updateEnrollment);

router.delete('/:id', authMiddleware, authorizeRole('student', 'admin'), deleteEnrollment);

module.exports = router;