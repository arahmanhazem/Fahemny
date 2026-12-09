const Review = require('../models/Review');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');


const createReview = async (req, res) => {
    try {
        // Extract data from request
        const { courseId, rating, comment } = req.body;
        const userId = req.user.id;

        // Validate required fields
        if (!courseId || rating === undefined) {
            return res.status(400).json({
                message: 'Course ID and rating are required.'
            });
        }

        // Validate rating
        if (
            typeof rating !== 'number' ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: 'Rating must be an integer between 1 and 5.'
            });
        }

        // Check if course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        // Check if student is enrolled in the course
        const enrollment = await Enrollment.findOne({
            user: userId,
            course: courseId
        });

        if (!enrollment) {
            return res.status(403).json({
                message: 'You must be enrolled in this course to submit a review.'
            });
        }

        // Create new review
        const review = new Review({
            user: userId,
            course: courseId,
            rating,
            comment
        });

        // Save review to MongoDB
        await review.save();

        return res.status(201).json({
            message: 'Review submitted successfully.',
            review
        });

    } catch (error) {

        // Handle invalid MongoDB IDs
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        // Handle duplicate reviews through unique index
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'You have already reviewed this course.'
            });
        }

        console.error('Error creating review:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

const getCourseReviews = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        const reviews = await Review.find({ course: courseId })
            .populate('user', 'name');

        return res.status(200).json({
            message: 'Reviews retrieved successfully.',
            count: reviews.length,
            reviews
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        console.error('Error retrieving reviews:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

const deleteReview = async (req, res) => {
    try {
        const reviewId = req.params.id;

        const review = await Review.findById(reviewId);

        if (!review) {
            return res.status(404).json({
                message: 'Review not found.'
            });
        }

        // Students can only delete their own reviews
        if (
            req.user.role === 'student' &&
            review.user.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You cannot delete another student review.'
            });
        }

        // Admins can delete any review
        await Review.findByIdAndDelete(reviewId);

        return res.status(200).json({
            message: 'Review deleted successfully.'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid review ID.'
            });
        }

        console.error('Error deleting review:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

module.exports = {
    createReview,
    getCourseReviews,
    deleteReview
};