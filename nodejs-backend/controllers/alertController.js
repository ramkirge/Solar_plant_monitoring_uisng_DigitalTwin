// controllers/alertController.js
const Alert = require('../models/Alert');
const User = require('../models/User');
const Plant = require('../models/Plant');

// @desc    Get all alerts with filtering
// @route   GET /api/alerts
// @access  Private
const getAlerts = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 20, 
            status, 
            severity, 
            type, 
            plant_id,
            equipment_id,
            assigned_to,
            start_date,
            end_date,
            sort_by = 'triggered_at',
            sort_order = 'desc',
            show_resolved = 'false'
        } = req.query;
        // console.log("req.query: ", req.query)

        const filter = {};
        
        // Apply filters
        if (status) filter.status = status;
        if (severity) filter.severity = severity;
        if (type) filter.type = type;
        if (plant_id) filter.plant_id = plant_id;
        if (equipment_id) filter['source.equipment_id'] = equipment_id;
        if (assigned_to) filter.assigned_to = assigned_to;

        // console.log("filter: ", filter)
        
        // Date range filter
        if (start_date || end_date) {
            filter.triggered_at = {};
            if (start_date) filter.triggered_at.$gte = new Date(start_date);
            if (end_date) filter.triggered_at.$lte = new Date(end_date);
        }

        // Hide resolved alerts by default
        if (show_resolved === 'false') {
            filter.status = { $ne: 'resolved' };
        }

        // Non-admin users can only see alerts from plants they're authorized for
        if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
            // Get plants the user is authorized for
            const userPlants = await Plant.find({
                'authorized_users.user': req.user._id
            }).select('code');
            
            const plantCodes = userPlants.map(plant => plant.code);
            filter.plant_id = { $in: plantCodes };
        }

        const sort = {};
        sort[sort_by] = sort_order === 'desc' ? -1 : 1;

        const alerts = await Alert.find()

        // const alerts = await Alert.find(filter)
        //     .populate('acknowledged_by', 'username profile.first_name profile.last_name')
        //     .populate('resolved_by', 'username profile.first_name profile.last_name')
        //     .populate('assigned_to', 'username profile.first_name profile.last_name')
        //     .populate('created_by', 'username profile.first_name profile.last_name')
        //     .sort(sort)
        //     .limit(limit * 1)
        //     .skip((page - 1) * limit);

        const total = await Alert.countDocuments(filter);
        //  console.log("alerts: ",alerts)

        // Check for auto-resolution on active alerts
        const activeAlerts = alerts.filter(alert => alert.status === 'active');
        for (let alert of activeAlerts) {
            await alert.checkAutoResolve();
        }
        // console.log("alerts: ",alerts)
        res.json({
            success: true,
            alerts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get alerts error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching alerts',
            error: error.message
        });
    }
};

// @desc    Get alert by ID
// @route   GET /api/alerts/:id
// @access  Private
const getAlert = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id)
            .populate('acknowledged_by', 'username profile.first_name profile.last_name')
            .populate('resolved_by', 'username profile.first_name profile.last_name')
            .populate('assigned_to', 'username profile.first_name profile.last_name')
            .populate('created_by', 'username profile.first_name profile.last_name')
            .populate('escalation.escalated_to.user', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        // Check access permissions
        if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
            const userPlants = await Plant.find({
                'authorized_users.user': req.user._id
            }).select('code');
            
            const plantCodes = userPlants.map(plant => plant.code);
            if (!plantCodes.includes(alert.plant_id)) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied to this alert'
                });
            }
        }

        res.json({
            success: true,
            alert
        });
    } catch (error) {
        console.error('Get alert error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching alert',
            error: error.message
        });
    }
};

// @desc    Create alert
// @route   POST /api/alerts
// @access  Private
const createAlert = async (req, res) => {
    try {
        const alertData = {
            ...req.body,
            created_by: req.user._id
        };

        // Verify plant exists
        const plant = await Plant.findOne({ code: alertData.plant_id });
        if (!plant) {
            return res.status(400).json({
                success: false,
                message: 'Plant not found'
            });
        }

        const alert = new Alert(alertData);
        await alert.save();

        // Populate for response
        await alert.populate('created_by', 'username profile.first_name profile.last_name');

        // Send notifications (in real implementation)
        await sendAlertNotifications(alert);

        res.status(201).json({
            success: true,
            message: 'Alert created successfully',
            alert
        });
    } catch (error) {
        console.error('Create alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error creating alert',
            error: error.message
        });
    }
};

// @desc    Update alert
// @route   PUT /api/alerts/:id
// @access  Private
const updateAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updated_by: req.user._id },
            { new: true, runValidators: true }
        )
        .populate('acknowledged_by', 'username profile.first_name profile.last_name')
        .populate('resolved_by', 'username profile.first_name profile.last_name')
        .populate('assigned_to', 'username profile.first_name profile.last_name')
        .populate('created_by', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert updated successfully',
            alert
        });
    } catch (error) {
        console.error('Update alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error updating alert',
            error: error.message
        });
    }
};
const deleteAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert deleted successfully'
        });
    } catch (error) {
        console.error('Delete alert error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting alert',
            error: error.message
        });
    }
};
// @desc    Acknowledge alert
// @route   PATCH /api/alerts/:id/acknowledge
// @access  Private
const acknowledgeAlert = async (req, res) => {
    try {
        const { notes } = req.body;

        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'acknowledged',
                acknowledged_by: req.user._id,
                acknowledged_at: new Date(),
                updated_by: req.user._id,
                ...(notes && { resolution_notes: notes })
            },
            { new: true }
        )
        .populate('acknowledged_by', 'username profile.first_name profile.last_name')
        .populate('assigned_to', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert acknowledged successfully',
            alert
        });
    } catch (error) {
        console.error('Acknowledge alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error acknowledging alert',
            error: error.message
        });
    }
};

// @desc    Resolve alert
// @route   PATCH /api/alerts/:id/resolve
// @access  Private
const resolveAlert = async (req, res) => {
    try {
        const { resolution_notes, action_taken, root_cause, prevention_measures } = req.body;

        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'resolved',
                resolved_by: req.user._id,
                resolved_at: new Date(),
                updated_by: req.user._id,
                resolution_notes,
                action_taken,
                root_cause,
                prevention_measures
            },
            { new: true }
        )
        .populate('resolved_by', 'username profile.first_name profile.last_name')
        .populate('assigned_to', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert resolved successfully',
            alert
        });
    } catch (error) {
        console.error('Resolve alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error resolving alert',
            error: error.message
        });
    }
};

// @desc    Dismiss alert
// @route   PATCH /api/alerts/:id/dismiss
// @access  Private/Admin
const dismissAlert = async (req, res) => {
    try {
        const { notes } = req.body;

        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { 
                status: 'dismissed',
                dismissed_by: req.user._id,
                dismissed_at: new Date(),
                updated_by: req.user._id,
                ...(notes && { resolution_notes: notes })
            },
            { new: true }
        )
        .populate('dismissed_by', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert dismissed successfully',
            alert
        });
    } catch (error) {
        console.error('Dismiss alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error dismissing alert',
            error: error.message
        });
    }
};

// @desc    Assign alert to user
// @route   PATCH /api/alerts/:id/assign
// @access  Private
const assignAlert = async (req, res) => {
    try {
        const { assigned_to } = req.body.assigned_to;

        // Verify user exists and is active
        const user = await User.findOne({ 
            _id: assigned_to, 
            'employment.status': 'active' 
        });
        
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'User not found or inactive'
            });
        }

        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { 
                assigned_to,
                updated_by: req.user._id
            },
            { new: true }
        )
        .populate('assigned_to', 'username profile.first_name profile.last_name');

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        res.json({
            success: true,
            message: 'Alert assigned successfully',
            alert
        });
    } catch (error) {
        console.error('Assign alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error assigning alert',
            error: error.message
        });
    }
};

// @desc    Escalate alert
// @route   PATCH /api/alerts/:id/escalate
// @access  Private
const escalateAlert = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.id);
        
        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        await alert.escalate();

        // Populate for response
        await alert.populate('escalation.escalated_to.user', 'username profile.first_name profile.last_name');

        res.json({
            success: true,
            message: 'Alert escalated successfully',
            alert
        });
    } catch (error) {
        console.error('Escalate alert error:', error);
        res.status(400).json({
            success: false,
            message: 'Error escalating alert',
            error: error.message
        });
    }
};

// @desc    Get alert statistics
// @route   GET /api/alerts/stats/overview
// @access  Private
const getAlertStats = async (req, res) => {
    try {
        const stats = await Alert.aggregate([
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
                                _id: { hour: { $hour: '$triggered_at' } },
                                count: { $sum: 1 }
                            }
                        }
                    ],
                    avg_resolution_time: [
                        {
                            $match: { resolved_at: { $exists: true } }
                        },
                        {
                            $group: {
                                _id: null,
                                avg_time: { $avg: { $subtract: ['$resolved_at', '$triggered_at'] } }
                            }
                        }
                    ],
                    equipment_alerts: [
                        { $group: { _id: '$equipment_id', count: { $sum: 1 } } }
                    ]
                }
            }
        ]);
        
        res.json({ success: true, stats: stats[0] });
    } catch (error) {
        console.error('Get alert stats error:', error);
        res.status(500).json({ success: false, message: 'Error fetching alert stats', error: error.message });
    }
};


// @desc    Get active critical alerts
// @route   GET /api/alerts/critical
// @access  Private
const getCriticalAlerts = async (req, res) => {
    try {
        const criticalAlerts = await Alert.find({
            severity: { $regex: /critical/i } // case-insensitive
        })
        .populate('assigned_to', 'username profile.first_name profile.last_name')
        .populate('plant_id', 'name code')
        .sort({ triggered_at: -1 })
        .limit(50);

        res.json({
            success: true,
            alerts: criticalAlerts,
            count: criticalAlerts.length
        });
    } catch (error) {
        console.error('Get critical alerts error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching critical alerts',
            error: error.message
        });
    }
};


// @desc    Get alerts for dashboard
// @route   GET /api/alerts/dashboard
// @access  Private
const getDashboardAlerts = async (req, res) => {
    try {
        const { plant_id } = req.query;

        const filter = { 
            status: { $in: ['active', 'acknowledged'] } 
        };
        
        if (plant_id) filter.plant_id = plant_id;

        // Non-admin users can only see alerts from plants they're authorized for
        if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
            const userPlants = await Plant.find({
                'authorized_users.user': req.user._id
            }).select('code');
            
            const plantCodes = userPlants.map(plant => plant.code);
            filter.plant_id = { $in: plantCodes };
        }

        const alerts = await Alert.find(filter)
            .populate('assigned_to', 'username profile.first_name profile.last_name')
            .populate('plant_id', 'name code')
            .sort({ severity: -1, triggered_at: -1 })
            .limit(20);

        res.json({
            success: true,
            alerts
        });
    } catch (error) {
        console.error('Get dashboard alerts error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard alerts',
            error: error.message
        });
    }
};

// Helper function to send notifications (stub implementation)
const sendAlertNotifications = async (alert) => {
    try {
        // This would integrate with your notification system (email, SMS, push)
        console.log(`📢 Sending notifications for alert: ${alert.title}`);
        
        // Determine who to notify based on alert severity and type
        let notifyRoles = [];
        
        switch (alert.severity) {
            case 'critical':
                notifyRoles = ['super_admin', 'admin', 'technician', 'operator'];
                break;
            case 'error':
                notifyRoles = ['admin', 'technician', 'operator'];
                break;
            case 'warning':
                notifyRoles = ['technician', 'operator'];
                break;
            case 'info':
                notifyRoles = ['operator'];
                break;
        }

        // Get users to notify
        const usersToNotify = await User.find({
            role: { $in: notifyRoles },
            'employment.status': 'active',
            'preferences.notifications': true
        }).select('email username profile');

        // In a real implementation, you would:
        // 1. Send emails
        // 2. Send SMS
        // 3. Send push notifications
        // 4. Update alert with notification status

        alert.notifications.recipients = usersToNotify.map(user => ({
            user: user._id,
            method: 'email',
            sent_at: new Date(),
            status: 'sent'
        }));

        alert.notifications.email_sent = true;
        await alert.save();

    } catch (error) {
        console.error('Notification error:', error);
    }
};

module.exports = {
    getAlerts,
    getAlert,
    createAlert,
    updateAlert,
    acknowledgeAlert,
    resolveAlert,
    dismissAlert,
    assignAlert,
    escalateAlert,
    getAlertStats,
    getCriticalAlerts,
    getDashboardAlerts,
    deleteAlert
};