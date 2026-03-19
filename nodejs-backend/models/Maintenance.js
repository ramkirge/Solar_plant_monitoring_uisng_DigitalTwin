// models/Maintenance.js
const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
    // Basic Information
    title: { 
        type: String, 
        required: [true, 'Maintenance title is required'],
        trim: true
    },
    description: { 
        type: String, 
        required: [true, 'Maintenance description is required'] 
    },
    
    // Equipment Information
    equipment_type: { 
        type: String, 
        required: true,
        enum: ['solar_panel', 'inverter', 'transformer', 'grid_connection', 'mounting_structure', 'cabling', 'monitoring_system', 'safety_equipment']
    },
    equipment_id: { type: String, required: true },
    plant_id: { type: String, required: true, ref: 'Plant' },
    
    // Maintenance Details
    maintenance_type: {
        type: String,
        required: true,
        enum: ['preventive', 'corrective', 'predictive', 'emergency', 'routine_check', 'calibration', 'upgrade']
    },
    priority: {
        type: String,
        required: true,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    category: {
        type: String,
        enum: ['electrical', 'mechanical', 'structural', 'cleaning', 'software', 'safety'],
        required: true
    },
    
    // Scheduling
    scheduled_date: { type: Date, required: true },
    completed_date: { type: Date },
    estimated_duration: { type: Number }, // in hours
    actual_duration: { type: Number }, // in hours
    
    // Status Tracking
    status: {
        type: String,
        required: true,
        enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'on_hold', 'pending_approval'],
        default: 'scheduled'
    },
    
    // Personnel
    assigned_technician: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: function() {
            return this.status !== 'pending_approval';
        }
    },
    performed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    // Cost & Resources
    estimated_cost: { type: Number, min: 0 },
    actual_cost: { type: Number, min: 0 },
    budget_category: String,
    
    parts_used: [{
        part_name: { type: String, required: true },
        part_number: String,
        quantity: { type: Number, required: true, min: 1 },
        unit_cost: { type: Number, required: true, min: 0 },
        supplier: String,
        warranty_until: Date
    }],
    
    // Work Details
    work_performed: String,
    issues_found: String,
    root_cause: String,
    recommendations: String,
    next_maintenance_date: Date,
    
    // Safety & Compliance
    safety_checks: [{
        check_name: { type: String, required: true },
        status: { type: String, enum: ['passed', 'failed', 'not_applicable'], required: true },
        notes: String,
        checked_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        checked_at: Date
    }],
    
    risk_assessment: {
        level: { type: String, enum: ['low', 'medium', 'high'] },
        precautions: [String],
        incidents: [{
            description: String,
            severity: { type: String, enum: ['minor', 'moderate', 'severe'] },
            action_taken: String,
            reported_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            reported_at: Date
        }]
    },
    
    // Documentation
    attachments: [{
        filename: String,
        original_name: String,
        mimetype: String,
        size: Number,
        url: String,
        uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploaded_at: { type: Date, default: Date.now }
    }],
    
    // Verification
    verified_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verification_date: { type: Date },
    verification_notes: String,
    
    // Quality Check
    quality_check: {
        passed: Boolean,
        checked_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        checked_at: Date,
        notes: String,
        rating: { type: Number, min: 1, max: 5 } // 1-5 scale
    },
    
    // System
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Indexes for better query performance
maintenanceSchema.index({ plant_id: 1, status: 1 });
maintenanceSchema.index({ assigned_technician: 1, scheduled_date: 1 });
maintenanceSchema.index({ equipment_type: 1, equipment_id: 1 });
maintenanceSchema.index({ scheduled_date: 1 });
maintenanceSchema.index({ priority: 1, status: 1 });

// Virtual for total parts cost
maintenanceSchema.virtual('total_parts_cost').get(function() {
    if (!this.parts_used || this.parts_used.length === 0) return 0;
    return this.parts_used.reduce((total, part) => {
        return total + (part.quantity * part.unit_cost);
    }, 0);
});

// Virtual for total cost (parts + labor)
maintenanceSchema.virtual('total_cost').get(function() {
    const partsCost = this.total_parts_cost;
    const laborCost = this.actual_cost || this.estimated_cost || 0;
    return partsCost + laborCost;
});

// Virtual for overdue status
maintenanceSchema.virtual('is_overdue').get(function() {
    return this.status === 'scheduled' && this.scheduled_date < new Date();
});

// Virtual for duration
maintenanceSchema.virtual('duration').get(function() {
    if (this.scheduled_date && this.completed_date) {
        return (this.completed_date - this.scheduled_date) / (1000 * 60 * 60); // hours
    }
    return null;
});

// Update updatedAt on save
maintenanceSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    
    // Auto-set completed_date when status changes to completed
    if (this.status === 'completed' && !this.completed_date) {
        this.completed_date = new Date();
    }
    
    next();
});

// Static method to get maintenance statistics
maintenanceSchema.statics.getStatistics = async function(plantId = null) {
    const matchStage = plantId ? { plant_id: plantId } : {};
    
    return await this.aggregate([
        { $match: matchStage },
        {
            $facet: {
                status_counts: [
                    { $group: { _id: '$status', count: { $sum: 1 } } }
                ],
                type_counts: [
                    { $group: { _id: '$maintenance_type', count: { $sum: 1 } } }
                ],
                priority_counts: [
                    { $group: { _id: '$priority', count: { $sum: 1 } } }
                ],
                monthly_completed: [
                    { $match: { status: 'completed' } },
                    {
                        $group: {
                            _id: {
                                year: { $year: '$completed_date' },
                                month: { $month: '$completed_date' }
                            },
                            count: { $sum: 1 },
                            total_cost: { $sum: '$actual_cost' }
                        }
                    },
                    { $sort: { '_id.year': -1, '_id.month': -1 } },
                    { $limit: 12 }
                ],
                overdue_count: [
                    { 
                        $match: { 
                            status: 'scheduled',
                            scheduled_date: { $lt: new Date() }
                        } 
                    },
                    { $count: 'count' }
                ]
            }
        }
    ]);
};

module.exports = mongoose.model('Maintenance', maintenanceSchema);