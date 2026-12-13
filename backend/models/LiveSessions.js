const mongoose = require('mongoose');

const liveSessionSchema = new mongoose.Schema({

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },

    educator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    meetingLink: {
        type: String,
        required: true,
        trim: true
    },

    scheduledAt: {
        type: Date,
        required: true
    }

}, { timestamps: true });


liveSessionSchema.index({ course: 1, scheduledAt: 1 });


const LiveSession = mongoose.model('LiveSession', liveSessionSchema);

module.exports = LiveSession;