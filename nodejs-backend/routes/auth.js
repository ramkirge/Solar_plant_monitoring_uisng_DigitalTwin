// routes/auth.js
const express = require('express');
const { body } = require('express-validator');
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    logout
} = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const registerValidation = [
    body('username')
        .isLength({ min: 3 })
        .withMessage('Username must be at least 3 characters'),
    body('email')
        .isEmail()
        .withMessage('Please include a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters')
];

const loginValidation = [
    body('email')
        .isEmail()
        .withMessage('Please include a valid email'),
    body('password')
        .exists()
        .withMessage('Password is required')
];

const updateProfileValidation = [
    body('profile.first_name')
        .optional()
        .isLength({ min: 1 })
        .withMessage('First name is required'),
    body('profile.last_name')
        .optional()
        .isLength({ min: 1 })
        .withMessage('Last name is required'),
    body('profile.phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please include a valid phone number')
];

const changePasswordValidation = [
    body('currentPassword')
        .exists()
        .withMessage('Current password is required'),
    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('New password must be at least 6 characters')
];

// Routes
router.post('/register', registerValidation, handleValidationErrors, register);
router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/logout', auth, logout);

router.get('/me', auth, getMe);
router.patch('/profile', auth, updateProfileValidation, handleValidationErrors, updateProfile);
router.put('/change-password', auth, changePasswordValidation, handleValidationErrors, changePassword);

module.exports = router;