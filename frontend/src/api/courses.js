import api from './client';

// GET all courses (anyone), comes with the educator's name and the category's name
export const getCourses = () =>
  api.get('/courses/getAllCourses').then((res) => res.data.courses);

// GET one course by its id (anyone)
export const getCourse = (id) =>
  api.get(`/courses/getCourseById/${id}`).then((res) => res.data.course);

// POST create a course (educator or admin)
export const createCourse = (data) =>
  api.post('/courses/createCourse', data).then((res) => res.data.course);

// PUT update a course (its educator or an admin)
export const updateCourse = (id, data) =>
  api.put(`/courses/updateCourse/${id}`, data).then((res) => res.data.course);

// DELETE a course (its educator or an admin)
export const deleteCourse = (id) => api.delete(`/courses/deleteCourse/${id}`);


//export const getCourses masalan creates a small function and makes it available to other files
//a page can write import { getCourses } from '../api/courses'

//get = Read, post = Create, put = Update, delete = Delete.
//${id} puts the course id f el address