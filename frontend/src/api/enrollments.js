import api from './client';

// POST enroll the logged in student in a course l el students bas
export const createEnrollment = (courseId) =>
  api.post('/enrollments/createEnrollment', { courseId }).then((res) => res.data.enrollment); //hena we figure out who is enrolling men el token
//fa mesh benestakhdem user id

// GET the logged in student's own enrollments each comes with the course title w description
export const getMyEnrollments = () =>
  api.get('/enrollments/getAllEnrollments').then((res) => res.data.enrollments);
//the backend reads bardo ur token w if u are a student it gives u ur own enrollment each one comes with course title and description

// DELETE remove an enrollment by its id
export const deleteEnrollment = (id) => api.delete(`/enrollments/${id}`);
//dih betakhod el enrollment id mesh el courseid