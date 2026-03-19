// models/Alert.js
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    // Alert Information
    title: { 
        type: String, 
        required: [true, 'Alert title is required'],
        trim: true
    },
    description: { 
        type: String, 
        required: [true, 'Alert description is required'] 
    },
    type: {
        type: String,
        required: true,
        enum: [
            'maintenance', 
            'performance', 
            'safety', 
            'system', 
            'weather', 
            'security',
            'equipment_failure',
            'efficiency_drop',
            'communication_loss',
            'power_quality'
        ]
    },
    sub_type: {
        type: String,
        // Dynamic based on type
    },
    severity: {
        type: String,
        required: true,
        enum: ['info', 'warning', 'error', 'critical'],
        default: 'info'
    },
    
    // Source Information
    plant_id: {
    type: String,
    required: function() {
        // Only required when creating new alert
        return this.isNew;
    },
    ref: 'Plant'
}
,
    source: {
        system: { 
            type: String, 
            required: true,
            enum: ['monitoring_system', 'manual', 'scheduled_check', 'external_api']
        },
        component: String,
        equipment_id: String,
        equipment_type: String,
      
    },
    
    // Alert Status & Lifecycle
    status: {
        type: String,
        enum: ['active', 'acknowledged', 'resolved', 'dismissed', 'escalated'],
        default: 'active'
    },
    auto_resolve: { type: Boolean, default: false },
    
    // Timing Information
    triggered_at: { type: Date, default: Date.now },
    acknowledged_at: Date,
    resolved_at: Date,
    dismissed_at: Date,
    escalation_at: Date,
    
    // Alert Rules & Thresholds
    threshold: {
        parameter: String, // e.g., 'temperature', 'efficiency', 'voltage'
        operator: {
            type: String,
            enum: ['>', '<', '>=', '<=', '==', '!=', 'between']
        },
        value: mongoose.Schema.Types.Mixed,
        min_value: Number,
        max_value: Number,
        unit: String
    },
    
    // Current Values (when alert was triggered)
    current_values: {
        value: mongoose.Schema.Types.Mixed,
        unit: String,
        timestamp: Date
    },
    
    // Personnel Information
    acknowledged_by: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    resolved_by: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    dismissed_by: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    assigned_to: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    
    // Resolution Information
    resolution_notes: String,
    action_taken: String,
    root_cause: String,
    prevention_measures: String,
    
    // Escalation Information
    escalation: {
        level: { type: Number, default: 1 },
        escalated_to: [{ 
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            escalated_at: Date,
            level: Number
        }],
        policy: {
            levels: [{
                level: Number,
                duration: Number, // minutes
                notify_roles: [String],
                auto_escalate: Boolean
            }]
        }
    },
    
    // Notification Settings
    notifications: {
        email_sent: { type: Boolean, default: false },
        sms_sent: { type: Boolean, default: false },
        push_sent: { type: Boolean, default: false },
        recipients: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            method: { type: String, enum: ['email', 'sms', 'push'] },
            sent_at: Date,
            status: { type: String, enum: ['sent', 'failed', 'pending'] }
        }]
    },
    
    // Related Data
    related_maintenance: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Maintenance' 
    },
    related_equipment: {
        type: String,
        equipment_id: String
    },
    
    // Metadata
    data: mongoose.Schema.Types.Mixed, // Additional alert data
    tags: [String],
    
    // System Fields
    created_by: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    updated_by: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Indexes for better query performance
alertSchema.index({ plant_id: 1, status: 1 });
alertSchema.index({ severity: 1, status: 1 });
alertSchema.index({ triggered_at: -1 });
alertSchema.index({ type: 1, status: 1 });
alertSchema.index({ 'source.equipment_id': 1 });
alertSchema.index({ assigned_to: 1, status: 1 });
alertSchema.index({ auto_resolve: 1 });

// Virtual for alert age (in minutes)
alertSchema.virtual('age_minutes').get(function() {
    return Math.floor((Date.now() - this.triggered_at) / (1000 * 60));
});

// Virtual for is_overdue (if not acknowledged in time)
alertSchema.virtual('is_overdue').get(function() {
    if (this.status !== 'active') return false;
    
    const overdueThresholds = {
        critical: 15, // 15 minutes
        error: 60,    // 1 hour
        warning: 240, // 4 hours
        info: 1440    // 24 hours
    };
    
    return this.age_minutes > (overdueThresholds[this.severity] || 60);
});

// Pre-save middleware to set sub_type based on type
alertSchema.pre('save', function(next) {
    if (this.isModified('type') && !this.sub_type) {
        const subTypes = {
            performance: ['efficiency_drop', 'power_output_low', 'irradiance_high', 'temperature_high'],
            maintenance: ['preventive_due', 'corrective_needed', 'maintenance_overdue'],
            safety: ['isolation_fault', 'ground_fault', 'arc_fault', 'temperature_critical'],
            system: ['communication_loss', 'data_gap', 'inverter_offline', 'meter_fault'],
            weather: ['high_wind', 'heavy_rain', 'snow_accumulation', 'hail_alert'],
            security: ['unauthorized_access', 'equipment_tamper', 'perimeter_breach']
        };
        
        this.sub_type = subTypes[this.type] ? subTypes[this.type][0] : 'general';
    }
    next();
});

// Static method to get alert statistics
alertSchema.statics.getStatistics = async function(plantId = null, timeRange = '24h') {
    const matchStage = plantId ? { plant_id: plantId } : {};
    
    // Time range filter
    let timeFilter = {};
    const now = new Date();
    switch (timeRange) {
        case '1h':
            timeFilter = { triggered_at: { $gte: new Date(now - 60 * 60 * 1000) } };
            break;
        case '24h':
            timeFilter = { triggered_at: { $gte: new Date(now - 24 * 60 * 60 * 1000) } };
            break;
        case '7d':
            timeFilter = { triggered_at: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) } };
            break;
        case '30d':
            timeFilter = { triggered_at: { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) } };
            break;
    }
    
    Object.assign(matchStage, timeFilter);

    return await this.aggregate([
        { $match: matchStage },
        {
            $facet: {
                status_counts: [
                    { $group: { _id: '$status', count: { $sum: 1 } } }
                ],
                severity_counts: [
                    { $group: { _id: '$severity', count: { $sum: 1 } } }
                ],
                type_counts: [
                    { $group: { _id: '$type', count: { $sum: 1 } } }
                ],
                hourly_trend: [
                    {
                        $group: {
                            _id: {
                                hour: { $hour: '$triggered_at' },
                                severity: '$severity'
                            },
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { '_id.hour': 1 } }
                ],
                avg_resolution_time: [
                    { $match: { status: 'resolved', resolved_at: { $exists: true } } },
                    {
                        $project: {
                            resolution_time: {
                                $divide: [
                                    { $subtract: ['$resolved_at', '$triggered_at'] },
                                    1000 * 60 // Convert to minutes
                                ]
                            }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            avg_time: { $avg: '$resolution_time' },
                            max_time: { $max: '$resolution_time' },
                            min_time: { $min: '$resolution_time' }
                        }
                    }
                ],
                equipment_alerts: [
                    { $match: { 'source.equipment_id': { $exists: true } } },
                    {
                        $group: {
                            _id: '$source.equipment_id',
                            count: { $sum: 1 },
                            critical_count: {
                                $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
                            }
                        }
                    },
                    { $sort: { count: -1 } },
                    { $limit: 10 }
                ]
            }
        }
    ]);
};

// Method to escalate alert
alertSchema.methods.escalate = async function() {
    if (this.status !== 'active' && this.status !== 'acknowledged') {
        throw new Error('Only active or acknowledged alerts can be escalated');
    }
    
    this.escalation.level += 1;
    this.escalation_at = new Date();
    this.status = 'escalated';
    
    await this.save();
    return this;
};

// Method to auto-resolve if conditions are met
alertSchema.methods.checkAutoResolve = async function() {
    if (this.auto_resolve && this.status === 'active') {
        // Check if the condition that triggered the alert has been resolved
        // This would typically involve querying current equipment status
        // For now, we'll use a simple timeout-based approach
        const autoResolveTime = {
            info: 24 * 60, // 24 hours in minutes
            warning: 12 * 60, // 12 hours
            error: 6 * 60, // 6 hours
            critical: 2 * 60 // 2 hours
        };
        
        if (this.age_minutes > autoResolveTime[this.severity]) {
            this.status = 'resolved';
            this.resolved_at = new Date();
            this.resolution_notes = 'Auto-resolved by system after timeout period';
            await this.save();
        }
    }
};

module.exports = mongoose.model('Alert', alertSchema);