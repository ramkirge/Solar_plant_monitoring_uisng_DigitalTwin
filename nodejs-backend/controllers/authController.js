// controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

//register
const register = async (req, res) => {
    try {
        const { username, email, password, role, profile } = req.body;

        const existingUser = await User.findOne({ 
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        const user = await User.create({
            username,
            email,
            password,
            role: role || 'viewer',
            profile
        });

        const token = generateToken(user._id);

        // Store token in secure cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                profile: user.profile
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        user.last_login = new Date();
        await user.save();

        const token = generateToken(user._id);

        // set cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                profile: user.profile,
                preferences: user.preferences
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
// logout
const logout = async (req, res) => {
    try {
        // Clear cookie
        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "strict"
        });

        // Optionally remove token from header (for SPA)
        res.setHeader("Authorization", "");

        res.json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//get current user
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//update profile
const updateProfile = async (req, res) => {
    try {
        const { profile, preferences } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: { ...(profile && { profile }), ...(preferences && { preferences }) }},
            { new: true }
        ).select('-password');

        res.json({ success: true, message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

//change-password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);

        if (!await user.comparePassword(currentPassword)) {
            return res.status(400).json({ success: false, message: 'Current password incorrect' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: 'Password changed successfully' });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { register, login, getMe, updateProfile, changePassword,logout };
