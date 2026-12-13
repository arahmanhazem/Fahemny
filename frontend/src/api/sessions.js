import api from './client';

// GET all live sessions of one course (must be logged in; students must be enrolled), sorted from soonest
export const getCourseSessions = (courseId) =>
  api.get(`/sessions/course/${courseId}`).then((res) => res.data.sessions);

// POST create a session for a course (the course's educator or an admin)
// data = { title, meetingLink, scheduledAt }
export const createSession = (courseId, data) =>
  api.post(`/sessions/${courseId}`, data).then((res) => res.data.liveSession);

// DELETE a session (its educator or an admin)
export const deleteSession = (id) => api.delete(`/sessions/${id}`);