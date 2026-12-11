import api from './client';

// GET all reviews of one course (anyone can see them), each comes with the student's name
export const getCourseReviews = (courseId) =>
  api.get(`/reviews/course/${courseId}`).then((res) => res.data.reviews);

// POST a review students who are enrolled bas are allowed
export const createReview = (data) => // el data hena 3obara aan el courseid w rating w comment
  api.post('/reviews', data).then((res) => res.data.review);

// DELETE a review , w only el student can delelte their own review w el admin
export const deleteReview = (id) => api.delete(`/reviews/${id}`);