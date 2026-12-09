const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

const createEnrollment = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id;

        if (!courseId) {
            return res.status(400).json({
                message: 'Course ID is required.'
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            user: userId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(409).json({
                message: 'User is already enrolled in this course.'
            });
        }

        const enrollment = new Enrollment({
            user: userId,
            course: courseId
        });

        await enrollment.save();

        return res.status(201).json({
            message: 'Enrollment created successfully.',
            enrollment
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'User is already enrolled in this course.'
            });
        }

        console.error('Error creating enrollment:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

const getAllEnrollments = async (req, res) => {
    try {
        let filter = {};

        // Students can only see their own enrollments
        if (req.user.role === 'student') {
            filter.user = req.user.id;
        }

        // Educators can only see enrollments in their courses
        else if (req.user.role === 'educator') {
            const educatorCourses = await Course.find({
                educator: req.user.id
            }).select('_id');

            const courseIds = educatorCourses.map(course => course._id);

            filter.course = { $in: courseIds };
        }

        // Admins can see all enrollments (filter remains empty)

        const enrollments = await Enrollment.find(filter)
            .populate('user', 'name email')
            .populate('course', 'title description');

        return res.status(200).json({
            message: 'Enrollments retrieved successfully.',
            count: enrollments.length,
            enrollments
        });

    } catch (error) {
        console.error('Error retrieving enrollments:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

const getEnrollmentById = async (req, res) => {
    try {
        // Get enrollment ID from URL
        const enrollmentId = req.params.id;

        // Find enrollment and populate related information
        const enrollment = await Enrollment.findById(enrollmentId)
            .populate('user', 'name email')
            .populate('course', 'title description');

        // Check if enrollment exists
        if (!enrollment) {
            return res.status(404).json({
                message: 'Enrollment not found.'
            });
        }

        // Students can only access their own enrollments
        if (
            req.user.role === 'student' &&
            enrollment.user._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You are not allowed to access this enrollment.'
            });
        }

        // Educators can only access enrollments belonging to their courses
        if (req.user.role === 'educator') {
            const course = await Course.findById(enrollment.course._id);

            if (!course || course.educator.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'You are not allowed to access this enrollment.'
                });
            }
        }

        // Admins can access all enrollments

        return res.status(200).json({
            message: 'Enrollment retrieved successfully.',
            enrollment
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid enrollment ID.'
            });
        }

        console.error('Error retrieving enrollment:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

const deleteEnrollment = async (req, res) => {
    try {
        const enrollmentId = req.params.id;

        const enrollment = await Enrollment.findById(enrollmentId);

        if (!enrollment) {
            return res.status(404).json({
                message: 'Enrollment not found.'
            });
        }

        // Student can only delete their own enrollment
        if (
            req.user.role === 'student' &&
            enrollment.user.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You cannot delete another student enrollment.'
            });
        }

        // Educator can only delete enrollments in their courses
        if (req.user.role === 'educator') {
            const course = await Course.findById(enrollment.course);

            if (!course || course.educator.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'You cannot delete enrollments from another educator course.'
                });
            }
        }

        // Admin can delete any enrollment
        await Enrollment.findByIdAndDelete(enrollmentId);

        return res.status(200).json({
            message: 'Enrollment deleted successfully.'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid enrollment ID.'
            });
        }

        console.error('Error deleting enrollment:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};

module.exports = {
    createEnrollment,
    getAllEnrollments,
    getEnrollmentById,
    deleteEnrollment
};