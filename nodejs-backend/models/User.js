// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: { 
        type: String, 
        required: [true, 'Username is required'], 
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters']
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'], 
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: { 
        type: String, 
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    
    // User Roles & Permissions
    role: { 
        type: String, 
        enum: ['super_admin', 'admin', 'technician', 'operator'],
        default: 'viewer'
    },
    
    // Technician Specific Fields
    technician_info: {
        specialization: {
            type: [String],
            enum: ['solar_panels', 'inverters', 'electrical', 'structural', 'monitoring']
        },
        certification: [String],
        experience_years: Number,
        contact_number: String,
        availability: {
            type: String,
            enum: ['available', 'busy', 'on_leave', 'off_duty'],
            default: 'available'
        },
        hourly_rate: Number
    },
    
    // Personal Information
    profile: {
        first_name: String,
        last_name: String,
        phone: String,
        address: {
            street: String,
            city: String,
            state: String,
            zip_code: String,
            country: String
        },
        emergency_contact: {
            name: String,
            relationship: String,
            phone: String
        }
    },
    
    // Employment Details
    employment: {
        employee_id: String,
        department: String,
        position: String,
        hire_date: Date,
        status: {
            type: String,
            enum: ['active', 'inactive', 'suspended'],
            default: 'active'
        }
    },
    
    // System
    last_login: Date,
    login_attempts: { type: Number, default: 0 },
    lock_until: Date,
    preferences: {
        theme: { type: String, default: 'light' },
        notifications: { type: Boolean, default: true },
        language: { type: String, default: 'en' }
    },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'technician_info.availability': 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Update updatedAt on save
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Check if account is locked
userSchema.virtual('isLocked').get(function() {
    return !!(this.lock_until && this.lock_until > Date.now());
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    if (this.isLocked) {
        throw new Error('Account is temporarily locked due to too many failed login attempts');
    }
    
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    
    if (!isMatch) {
        this.login_attempts += 1;
        if (this.login_attempts >= 5) {
            this.lock_until = Date.now() + 30 * 60 * 1000; // Lock for 30 minutes
        }
        await this.save();
        return false;
    }
    
    // Reset login attempts on successful login
    if (this.login_attempts > 0) {
        this.login_attempts = 0;
        this.lock_until = undefined;
        this.last_login = new Date();
        await this.save();
    }
    
    return true;
};

// Get user full name
userSchema.virtual('fullName').get(function() {
    return `${this.profile?.first_name || ''} ${this.profile?.last_name || ''}`.trim();
});

// Transform output to remove password
userSchema.methods.toJSON = function() {
    const user = this.toObject();
    delete user.password;
    delete user.login_attempts;
    delete user.lock_until;
    return user;
};

module.exports = mongoose.model('User', userSchema);