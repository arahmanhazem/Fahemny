const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const loginUser = async (req, res) => { 
    try{
        const { email, password } = req.body;
        if(!email || !password){
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (!existingUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

    const isPasswordCorrect = await bcrypt.compare(   //returns boolean value
    password,
    existingUser.password
    );

    if (!isPasswordCorrect) {
             return res.status(401).json({
            message: 'Invalid email or password'
        });
    }
    const token = jwt.sign(
    { id: existingUser._id, role: existingUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
);
        return res.status(200).json({
    message: 'Login successful',
    token,
    user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role
    }
    });
    }
    catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
        message: 'Server error during login'
    });
}
}
module.exports={loginUser};