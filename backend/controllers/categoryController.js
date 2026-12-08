const EducationalCategory = require('../models/EducationalCategory');

const createCategory = async (req, res) => {
    try {
        const { name, type, parentCategory } = req.body;

        if (!name || !type) {
            return res.status(400).json({
                message: 'Name and type are required.'
            });
        }

        if (parentCategory) {
            const parent = await EducationalCategory.findById(parentCategory);

            if (!parent) {
                return res.status(404).json({
                    message: 'Parent category not found.'
                });
            }
        }

        const newCategory = new EducationalCategory({
            name,
            type,
            parentCategory: parentCategory || null
        });

        await newCategory.save();

        return res.status(201).json({
            message: 'Category created successfully.',
            category: newCategory
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This category already exists under this parent.'
            });
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Create category error:', error);

        return res.status(500).json({
            message: 'Server error while creating category.'
        });
    }
};


const getAllCategories = async (req, res) => {
    try {
        const categories = await EducationalCategory.find();

        return res.status(200).json({
            categories
        });

    } catch (error) {
        console.error('Get categories error:', error);

        return res.status(500).json({
            message: 'Server error while retrieving categories.'
        });
    }
};

const getCategoryById = async (req, res) => {
    try {
        const category = await EducationalCategory.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: 'Category not found.'
            });
        }

        return res.status(200).json({
            category
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid category ID.'
            });
        }

        console.error('Get category error:', error);

        return res.status(500).json({
            message: 'Server error while retrieving category.'
        });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { name, type, parentCategory } = req.body;

        const category = await EducationalCategory.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: 'Category not found.'
            });
        }

        if (name !== undefined) {
            category.name = name;
        }

        if (type !== undefined) {
            category.type = type;
        }

        if (parentCategory !== undefined) {
            if (parentCategory === req.params.id) {
                return res.status(400).json({
                    message: 'A category cannot be its own parent.'
                });
            }

            if (parentCategory !== null) {
                const parent = await EducationalCategory.findById(parentCategory);

                if (!parent) {
                    return res.status(404).json({
                        message: 'Parent category not found.'
                    });
                }
            }

            category.parentCategory = parentCategory;
        }

        await category.save();

        return res.status(200).json({
            message: 'Category updated successfully.',
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'This category already exists under this parent.'
            });
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Update category error:', error);

        return res.status(500).json({
            message: 'Server error while updating category.'
        });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const category = await EducationalCategory.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: 'Category not found.'
            });
        }

        const childCategory = await EducationalCategory.findOne({
            parentCategory: category._id
        });

        if (childCategory) {
            return res.status(400).json({
                message: 'Cannot delete a category that has child categories.'
            });
        }

        await EducationalCategory.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: 'Category deleted successfully.'
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid category ID.'
            });
        }

        console.error('Delete category error:', error);

        return res.status(500).json({
            message: 'Server error while deleting category.'
        });
    }
};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};



