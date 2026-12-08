const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

const {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} = require('../controllers/courseController');

router.post('/createCourse',authMiddleware,authorizeRole('admin','educator'), createCourse);

router.get('/getAllCourses', getAllCourses);

router.get('/getCourseById/:id', getCourseById);

router.put('/updateCourse/:id',authMiddleware,authorizeRole('admin','educator'), updateCourse);

router.delete('/deleteCourse/:id',authMiddleware,authorizeRole('admin','educator'), deleteCourse);

module.exports = router;