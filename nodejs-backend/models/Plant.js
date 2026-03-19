// models/Plant.js
const mongoose = require('mongoose');

const plantSchema = new mongoose.Schema({
    // Basic Information
    name: { 
        type: String, 
        required: [true, 'Plant name is required'],
        unique: true
    },
    code: { 
        type: String, 
        required: [true, 'Plant code is required'],
        unique: true,
        uppercase: true
    },
    description: String,
    
    // Location
    location: {
        address: String,
        city: String,
        state: String,
        country: String,
        zip_code: String,
        coordinates: {
            latitude: Number,
            longitude: Number
        }
    },
    
    // Technical Specifications
    specifications: {
        capacity: { type: Number, required: true }, // in kW
        technology: { 
            type: String, 
            enum: ['monocrystalline', 'polycrystalline', 'thin_film'],
            default: 'monocrystalline'
        },
        panel_count: Number,
        inverter_count: Number,
        installation_date: Date,
        commissioning_date: Date,
        expected_lifetime: { type: Number, default: 25 }, // in years
        efficiency: Number // percentage
    },
    
    // Financial Information
    financial: {
        total_investment: Number,
        maintenance_budget: Number,
        tariff_rate: Number,
        expected_roi: Number,
        insurance_details: {
            provider: String,
            policy_number: String,
            expiry_date: Date,
            coverage_amount: Number
        }
    },
    
    // Operational Information
    operational: {
        status: {
            type: String,
            enum: ['operational', 'maintenance', 'offline', 'construction'],
            default: 'operational'
        },
        last_maintenance: Date,
        next_maintenance: Date,
        uptime_percentage: { type: Number, default: 0 },
        performance_ratio: { type: Number, default: 0 }
    },
    
    // Contacts
    contacts: {
        site_manager: {
            name: String,
            phone: String,
            email: String
        },
        technical_contact: {
            name: String,
            phone: String,
            email: String
        },
        emergency_contact: {
            name: String,
            phone: String,
            email: String
        }
    },
    
    // Access Control
    authorized_users: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['manager', 'operator', 'viewer'] },
        assigned_date: { type: Date, default: Date.now }
    }],
    
    // System
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    is_active: { type: Boolean, default: true },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Indexes
plantSchema.index({ code: 1 });
plantSchema.index({ 'location.city': 1 });
plantSchema.index({ 'operational.status': 1 });
plantSchema.index({ 'specifications.capacity': 1 });

// Virtual for plant age
plantSchema.virtual('age').get(function() {
    if (!this.specifications.installation_date) return 0;
    const diff = Date.now() - this.specifications.installation_date.getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
});

// Update updatedAt on save
plantSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Plant', plantSchema);