import api from './client';

//el import dah reuses client.js, so every request automatically goes to localhost:5000/api 
//and carries your token. That's how the backend knows if you're an admin or an educator.


// GET /api/categories (anyone can see them)
export const getCategories = () =>
  api.get('/categories').then((res) => res.data.categories);

// POST /api/categories (admin only)
export const createCategory = (data) =>
  api.post('/categories', data).then((res) => res.data.category);

// PUT /api/categories/:id (admin only)
export const updateCategory = (id, data) =>
  api.put(`/categories/${id}`, data).then((res) => res.data.category);

// DELETE /api/categories/:id (admin only)
export const deleteCategory = (id) => api.delete(`/categories/${id}`);