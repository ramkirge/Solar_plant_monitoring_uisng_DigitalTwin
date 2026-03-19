// controllers/userController.js
const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, role, search } = req.query;
        
        const filter = {};
        if (role) filter.role = role;
        if (search) {
            filter.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { 'profile.first_name': { $regex: search, $options: 'i' } },
                { 'profile.last_name': { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(filter)
            .select('-password -login_attempts -lock_until')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await User.countDocuments(filter);

        res.json({
            success: true,
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password -login_attempts -lock_until');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user',
            error: error.message
        });
    }
};
const createUser = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;

        // Validate required fields
        if (!username || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password, and role are required."
            });
        }

        // Allowed roles based on who is creating
        const allowedRolesForAdmin = ['technician', 'operator'];
        const allowedRolesForSuperAdmin = ['admin', 'technician', 'operator'];

        // If admin is creating user
        if (req.user.role === 'admin') {
            if (!allowedRolesForAdmin.includes(role)) {
                return res.status(403).json({
                    success: false,
                    message: "Admin can only create Technician or Operator."
                });
            }
        }

        // If super admin is creating user
        if (req.user.role === 'super_admin') {
            if (!allowedRolesForSuperAdmin.includes(role)) {
                return res.status(403).json({
                    success: false,
                    message: "Super Admin can create Admin, Technician, Operator only."
                });
            }
        }

        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // Create new user
        const newUser = await User.create({
            username,
            email,
            password,
            role
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};
// @desc    Get all operators
// @route   GET /api/users/operators
// @access  Admin, Super Admin
const getOperators = async (req, res) => {
    try {
        const operators = await User.find({ role: 'operator' }).select('-password');

        res.status(200).json({
            success: true,
            count: operators.length,
            data: operators
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};


// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    try {
        const { username, email, role, profile, employment, technician_info } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            {
                ...(username && { username }),
                ...(email && { email }),
                ...(role && { role }),
                ...(profile && { profile }),
                ...(employment && { employment }),
                ...(technician_info && { technician_info })
            },
            { new: true, runValidators: true }
        ).select('-password -login_attempts -lock_until');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User updated successfully',
            user
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
};

// @desc    Get technicians
// @route   GET /api/users/technicians
// @access  Private
const getTechnicians = async (req, res) => {
    try {
        const technicians = await User.find({ 
            role: 'technician',
            'employment.status': 'active'
        })
        .select('username profile technician_info')
        .sort({ 'profile.first_name': 1 });

        res.json({
            success: true,
            technicians
        });
    } catch (error) {
        console.error('Get technicians error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching technicians',
            error: error.message
        });
    }
};

module.exports = {
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getTechnicians,
    createUser,
    getOperators
};