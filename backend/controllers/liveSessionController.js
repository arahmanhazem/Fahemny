const LiveSession = require('../models/LiveSessions');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');


// ==========================================
// CREATE LIVE SESSION
// ==========================================

const createLiveSession = async (req, res) => {
    try {
        const { title, meetingLink, scheduledAt } = req.body;
        const courseId = req.params.courseId;

        if (!title || !meetingLink || !scheduledAt) {
            return res.status(400).json({
                message: 'Title, meeting link and scheduled date are required.'
            });
        }

        // Validate meeting link
        let parsedURL;

        try {
            parsedURL = new URL(meetingLink);
        } catch {
            return res.status(400).json({
                message: 'Invalid meeting link.'
            });
        }

        const allowedDomains = [
            'zoom.us',
            'meet.google.com',
            'youtube.com',
            'youtu.be'
        ];

        const hostname = parsedURL.hostname.toLowerCase();

        const validDomain = allowedDomains.some(domain =>
            hostname === domain || hostname.endsWith('.' + domain)
        );

        if (
            !['https:', 'http:'].includes(parsedURL.protocol) ||
            !validDomain
        ) {
            return res.status(400).json({
                message: 'Only Zoom, Google Meet and YouTube links are allowed.'
            });
        }

        // Validate date
        const sessionDate = new Date(scheduledAt);

        if (isNaN(sessionDate.getTime())) {
            return res.status(400).json({
                message: 'Invalid session date.'
            });
        }

        // Check if course exists
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        // Educator can only create sessions for their own courses
        if (
            req.user.role === 'educator' &&
            course.educator.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You can only create sessions for your own courses.'
            });
        }

        const liveSession = new LiveSession({
            course: courseId,
            educator: course.educator,
            title,
            meetingLink,
            scheduledAt: sessionDate
        });

        await liveSession.save();

        return res.status(201).json({
            message: 'Live session created successfully.',
            liveSession
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        console.error('Error creating live session:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};


// ==========================================
// GET LIVE SESSIONS FOR A COURSE
// ==========================================

const getCourseSessions = async (req, res) => {
    try {
        const courseId = req.params.courseId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found.'
            });
        }

        // Check access permissions

        if (
            req.user.role === 'student'
        ) {
            const enrollment = await Enrollment.findOne({
                user: req.user.id,
                course: courseId
            });

            if (!enrollment) {
                return res.status(403).json({
                    message: 'You must be enrolled to view live sessions.'
                });
            }
        }

        else if (
            req.user.role === 'educator' &&
            course.educator.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You cannot access sessions for another educator course.'
            });
        }

        const sessions = await LiveSession.find({
            course: courseId
        })
            .populate('educator', 'name')
            .sort({ scheduledAt: 1 });

        return res.status(200).json({
            message: 'Live sessions retrieved successfully.',
            count: sessions.length,
            sessions
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid course ID.'
            });
        }

        console.error('Error retrieving live sessions:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};


// ==========================================
// DELETE LIVE SESSION
// ==========================================

const deleteLiveSession = async (req, res) => {
    try {
        const sessionId = req.params.id;

        const session = await LiveSession.findById(sessionId);

        if (!session) {
            return res.status(404).json({
                message: 'Live session not found.'
            });
        }

        // Educators can only delete their own sessions
        if (
            req.user.role === 'educator' &&
            session.educator.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: 'You cannot delete another educator session.'
            });
        }

        await LiveSession.findByIdAndDelete(sessionId);

        return res.status(200).json({
            message: 'Live session deleted successfully.'
        });

    } catch (error) {

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid session ID.'
            });
        }

        console.error('Error deleting live session:', error);

        return res.status(500).json({
            message: 'Internal server error.'
        });
    }
};


module.exports = {
    createLiveSession,
    getCourseSessions,
    deleteLiveSession
};