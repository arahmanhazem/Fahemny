const express = require('express');
const router = express.Router();

const {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');

const authMiddleware = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

// CREATE category (Admin only)
router.post('/', authMiddleware, authorizeRole('admin'), createCategory);

// GET all categories (Public)
router.get('/', getAllCategories);

// GET one category (Public)
router.get('/:id', getCategoryById);

// UPDATE category (Admin only)
router.put('/:id', authMiddleware, authorizeRole('admin'), updateCategory);

// DELETE category (Admin only)
router.delete('/:id', authMiddleware, authorizeRole('admin'), deleteCategory);

module.exports = router;