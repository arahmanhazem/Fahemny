const express = require('express');
const router = express.Router();

const {
    createReview,
    getCourseReviews,
    deleteReview
} = require('../controllers/reviewController');

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

// Submit a review
router.post('/', authMiddleware, authorizeRole('student'), createReview);

// Get reviews for a specific course
router.get('/course/:courseId', getCourseReviews);

// Delete a review
router.delete('/:id', authMiddleware, authorizeRole('student', 'admin'), deleteReview);

module.exports = router;