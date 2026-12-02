const User = require('../models/User');

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        console.error('Profile error:', error);

        return res.status(500).json({
            message: 'Error fetching user profile.'
        });
    }
};

module.exports = getUserProfile;