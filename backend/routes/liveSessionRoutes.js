const express = require('express');
const router = express.Router();

const {
    createLiveSession,
    getCourseSessions,
    deleteLiveSession
} = require('../controllers/liveSessionController');

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');


// Create a live session
router.post(
    '/:courseId',
    authMiddleware,
    authorizeRole('educator', 'admin'),
    createLiveSession
);


// Get sessions for a specific course
router.get(
    '/course/:courseId',
    authMiddleware,
    authorizeRole('student', 'educator', 'admin'),
    getCourseSessions
);


// Delete a live session
router.delete(
    '/:id',
    authMiddleware,
    authorizeRole('educator', 'admin'),
    deleteLiveSession
);


module.exports = router;