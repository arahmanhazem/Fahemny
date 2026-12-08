
const Course = require('../models/Course');
const User = require('../models/User');
const EducationalCategory = require('../models/EducationalCategory');

const createCourse = async (req, res) => {
    try {
        // 1. Extract data from request body
        const { title, description, price, educationalCategory, educatorId } = req.body;

        // 2. Check required fields
        if (!title || !description || price === undefined || !educationalCategory) {
            return res.status(400).json({
                message: 'Title, description, price and educational category are required.'
            });
        }

        // 3. Validate price
        if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number.'
            });
        }

        // 4. Determine the educator ID
        let finalEducatorId;

        if (req.user.role === 'educator') {
            finalEducatorId = req.user.id;
        } else {
            if (!educatorId) {
                return res.status(400).json({
                    message: 'Educator ID is required when an admin creates a course.'
                });
            }

            finalEducatorId = educatorId;
        }

        // 5. Check that the educator exists and has the educator role
        const educator = await User.findById(finalEducatorId);

        if (!educator || educator.role !== 'educator') {
            return res.status(400).json({
                message: 'Invalid educator ID or the user is not an educator.'
            });
        }

        // 6. Check that the educational category exists
        const category = await EducationalCategory.findById(educationalCategory);

        if (!category) {
            return res.status(404).json({
                message: 'Educational category not found.'
            });
        }

        // 7. Check for duplicate courses by the same educator
        const existingCourse = await Course.findOne({
            title: title.trim(),
            educator: finalEducatorId
        });

        if (existingCourse) {
            return res.status(409).json({
                message: 'This educator already has a course with this title.'
            });
        }

        // 8. Create a new course document
        const newCourse = new Course({
            title: title.trim(),
            description,
            educator: finalEducatorId,
            price,
            educationalCategory
        });

        // 9. Save the course in MongoDB
        await newCourse.save();

        // 10. Return success response
        return res.status(201).json({
            message: 'Course created successfully.',
            course: newCourse
        });

    } catch (error) {
        // Handle invalid MongoDB IDs
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid educator or educational category ID.'
            });
        }

        console.error('Error creating course:', error);

        return res.status(500).json({
            message: 'Internal server error while creating course.'
        });
    }
};


const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .populate('educator', 'name email') //populate beykhaly shakl el haga ebaa representable badal ma yerturn el id bas beyragaa name w email bta3 el educator
            .populate('educationalCategory', 'name type');

        return res.status(200).json({
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error('Error retrieving courses:', error);

        return res.status(500).json({
            message: 'Internal server error while retrieving courses.'
        });
    }
};

const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('educator', 'name email')
            .populate('educationalCategory', 'name type');

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        return res.status(200).json({
            course
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        console.error('Error retrieving course:', error);

        return res.status(500).json({
            message: 'Internal server error while retrieving course.'
        });
    }
};
const updateCourse = async (req, res) => {
    try {
        const { title, description, price, educationalCategory } = req.body;

        // 1. Find the course
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        // 2. Check ownership (admins can update any course)
        if (
            req.user.role !== 'admin' &&
            course.educator.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You are not allowed to update this course.'
            });
        }

        // 3. Validate price if provided
        if (price !== undefined &&
            (typeof price !== 'number' || !Number.isFinite(price) || price < 0)) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number.'
            });
        }

        // 4. Validate educational category if provided
        if (educationalCategory !== undefined) {
            const category = await EducationalCategory.findById(educationalCategory);

            if (!category) {
                return res.status(404).json({
                    message: 'Educational category not found.'
                });
            }

            course.educationalCategory = educationalCategory;
        }

        // 5. Update provided fields
        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: 'Title cannot be empty.'
                });
            }

            course.title = title.trim();
        }

        if (description !== undefined) {
            if (!description.trim()) {
                return res.status(400).json({
                    message: 'Description cannot be empty.'
                });
            }

            course.description = description;
        }

        if (price !== undefined) {
            course.price = price;
        }

        // 6. Check for duplicate title under the same educator
        const existingCourse = await Course.findOne({
            title: course.title,
            educator: course.educator,
            _id: { $ne: course._id }
        });

        if (existingCourse) {
            return res.status(409).json({
                message: 'This educator already has a course with this title.'
            });
        }

        // 7. Save changes
        await course.save();

        return res.status(200).json({
            message: 'Course updated successfully.',
            course
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course or category ID.'
            });
        }

        console.error('Update course error:', error);

        return res.status(500).json({
            message: 'Internal server error while updating course.'
        });
    }
};
const deleteCourse = async (req, res) => {
    try {
        // 1. Find the course
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        // 2. Check ownership
        if (
            req.user.role !== 'admin' &&
            course.educator.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You are not allowed to delete this course.'
            });
        }

        // 3. Delete from MongoDB
        await Course.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: 'Course deleted successfully.'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        console.error('Delete course error:', error);

        return res.status(500).json({
            message: 'Internal server error while deleting course.'
        });
    }
};
module.exports = {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse
};
