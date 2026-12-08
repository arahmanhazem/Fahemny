const express = require('express');
const router = express.Router();

const {
    createReview,
    getCourseReviews,
    getReviewById,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

// Submit a review
router.post('/', authMiddleware, authorizeRole('student'), createReview);

// Get reviews for a specific course
router.get('/course/:courseId', getCourseReviews);

// Get a specific review
router.get('/:id', getReviewById);

// Update a review
router.put('/:id', authMiddleware, authorizeRole('student', 'admin'), updateReview);

// Delete a review
router.delete('/:id', authMiddleware, authorizeRole('student', 'admin'), deleteReview);

module.exports = router;