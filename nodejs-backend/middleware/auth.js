// middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        // Check token from cookie OR authorization header
        const token = req.cookies?.token || req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found. Invalid token.'
            });
        }

        if (user.employment?.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Account is not active. Contact administrator.'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);

        return res.status(401).json({
            success: false,
            message: 'Invalid token or session expired.'
        });
    }
};

// ---------------------- ROLE AUTH ----------------------
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.'
            });
        }
        next();
    };
};

// ---------------------- OWNERSHIP OR ADMIN ----------------------
const requireOwnershipOrAdmin = (model, paramName = 'id') => {
    return async (req, res, next) => {
        try {
            const document = await model.findById(req.params[paramName]);
            
            if (!document) {
                return res.status(404).json({
                    success: false,
                    message: 'Resource not found'
                });
            }

            // Admins bypass all
            if (['super_admin', 'admin'].includes(req.user.role)) {
                return next();
            }

            // Check standard ownership
            if (document.created_by?.toString() === req.user._id.toString()) {
                return next();
            }

            // For maintenance technician
            if (model.modelName === 'Maintenance' && document.assigned_technician) {
                if (document.assigned_technician.toString() === req.user._id.toString()) {
                    return next();
                }
            }

            return res.status(403).json({
                success: false,
                message: 'Access denied. You do not have permission.'
            });

        } catch (error) {
            console.error("Ownership Middleware Error:", error);

            res.status(500).json({
                success: false,
                message: 'Server error during authorization check'
            });
        }
    };
};

module.exports = { auth, requireRole, requireOwnershipOrAdmin };
