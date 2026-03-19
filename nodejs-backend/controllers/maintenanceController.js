// controllers/maintenanceController.js
const Maintenance = require('../models/Maintenance');
const Plant = require('../models/Plant');

// @desc    Get all maintenance records
// @route   GET /api/maintenance
// @access  Private
const getMaintenanceRecords = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            status, 
            equipment_type, 
            plant_id, 
            priority,
            maintenance_type,
            start_date,
            end_date,
            sort_by = 'scheduled_date',
            sort_order = 'desc'
        } = req.query;

        const filter = {};
        
        // Apply filters
        if (status) filter.status = status;
        if (equipment_type) filter.equipment_type = equipment_type;
        if (plant_id) filter.plant_id = plant_id;
        if (priority) filter.priority = priority;
        if (maintenance_type) filter.maintenance_type = maintenance_type;
        
        // Date range filter
        if (start_date || end_date) {
            filter.scheduled_date = {};
            if (start_date) filter.scheduled_date.$gte = new Date(start_date);
            if (end_date) filter.scheduled_date.$lte = new Date(end_date);
        }

        // Non-admin users can only see records they created or are assigned to
        if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
            filter.$or = [
                { created_by: req.user._id },
                { assigned_technician: req.user._id }
            ];
        }

        const sort = {};
        sort[sort_by] = sort_order === 'desc' ? -1 : 1;

        const maintenance = await Maintenance.find(filter)
            .populate('assigned_technician', 'username profile.first_name profile.last_name technician_info')
            .populate('performed_by', 'username profile.first_name profile.last_name')
            .populate('verified_by', 'username profile.first_name profile.last_name')
            .populate('created_by', 'username profile.first_name profile.last_name')
            .sort(sort)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Maintenance.countDocuments(filter);

        res.json({
            success: true,
            maintenance,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get maintenance error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching maintenance records',
            error: error.message
        });
    }
};

// @desc    Get maintenance record by ID
// @route   GET /api/maintenance/:id
// @access  Private
const getMaintenanceRecord = async (req, res) => {
    try {
        const maintenance = await Maintenance.findById(req.params.id)
            .populate('assigned_technician', 'username profile.first_name profile.last_name technician_info')
            .populate('performed_by', 'username profile.first_name profile.last_name')
            .populate('verified_by', 'username profile.first_name profile.last_name')
            .populate('created_by', 'username profile.first_name profile.last_name');

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance record not found'
            });
        }

        // Check access permissions
        if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
            if (maintenance.created_by._id.toString() !== req.user._id.toString() &&
                (!maintenance.assigned_technician || maintenance.assigned_technician._id.toString() !== req.user._id.toString())) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied to this maintenance record'
                });
            }
        }

        res.json({
            success: true,
            maintenance
        });
    } catch (error) {
        console.error('Get maintenance record error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching maintenance record',
            error: error.message
        });
    }
};

// @desc    Create maintenance record
// @route   POST /api/maintenance
// @access  Private
const createMaintenanceRecord = async (req, res) => {
    try {
        const maintenanceData = {
            ...req.body,
            created_by: req.user._id
        };
        console.log(maintenanceData)

        // Verify plant exists
        const plant = await Plant.findOne({ _id: maintenanceData.plant_id });
        console.log("Backend plant: " + plant)
        if (!plant) {
            return res.status(400).json({
                success: false,
                message: 'Plant not found'
            });
        }

        const maintenance = new Maintenance(maintenanceData);
        await maintenance.save();

        // Populate for response
        await maintenance.populate('assigned_technician', 'username profile.first_name profile.last_name');
        await maintenance.populate('created_by', 'username profile.first_name profile.last_name');

        res.status(201).json({
            success: true,
            message: 'Maintenance record created successfully',
            maintenance
        });
    } catch (error) {
        console.error('Create maintenance error:', error);
        res.status(400).json({
            success: false,
            message: 'Error creating maintenance record',
            error: error.message
        });
    }
};

// @desc    Update maintenance record
// @route   PUT /api/maintenance/:id
// @access  Private
const updateMaintenanceRecord = async (req, res) => {
    try {
        const maintenance = await Maintenance.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updated_by: req.user._id },
            { new: true, runValidators: true }
        )
        .populate('assigned_technician', 'username profile.first_name profile.last_name technician_info')
        .populate('performed_by', 'username profile.first_name profile.last_name')
        .populate('verified_by', 'username profile.first_name profile.last_name')
        .populate('created_by', 'username profile.first_name profile.last_name');

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance record not found'
            });
        }

        res.json({
            success: true,
            message: 'Maintenance record updated successfully',
            maintenance
        });
    } catch (error) {
        console.error('Update maintenance error:', error);
        res.status(400).json({
            success: false,
            message: 'Error updating maintenance record',
            error: error.message
        });
    }
};

// @desc    Update maintenance status
// @route   PATCH /api/maintenance/:id/status
// @access  Private
const updateMaintenanceStatus = async (req, res) => {
    try {
        const { status, completed_date, performed_by, resolution_notes } = req.body;

        const updateData = { 
            status, 
            updated_by: req.user._id 
        };
        
        if (status === 'completed') {
            updateData.completed_date = completed_date || new Date();
            updateData.performed_by = performed_by || req.user._id;
            updateData.resolution_notes = resolution_notes;
        }

        const maintenance = await Maintenance.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        )
        .populate('assigned_technician', 'username profile.first_name profile.last_name')
        .populate('performed_by', 'username profile.first_name profile.last_name');

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance record not found'
            });
        }

        res.json({
            success: true,
            message: 'Maintenance status updated successfully',
            maintenance
        });
    } catch (error) {
        console.error('Update maintenance status error:', error);
        res.status(400).json({
            success: false,
            message: 'Error updating maintenance status',
            error: error.message
        });
    }
};

// @desc    Delete maintenance record
// @route   DELETE /api/maintenance/:id
// @access  Private/Admin
const deleteMaintenanceRecord = async (req, res) => {
    try {
        const maintenance = await Maintenance.findByIdAndDelete(req.params.id);
        
        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance record not found'
            });
        }

        res.json({
            success: true,
            message: 'Maintenance record deleted successfully'
        });
    } catch (error) {
        console.error('Delete maintenance error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting maintenance record',
            error: error.message
        });
    }
};

// @desc    Get maintenance statistics
// @route   GET /api/maintenance/stats/overview
// @access  Private
const getMaintenanceStats = async (req, res) => {
    try {
        const { plant_id } = req.query;
        
        const stats = await Maintenance.getStatistics(plant_id);
        
        res.json({
            success: true,
            stats: stats[0] // aggregate returns array
        });
    } catch (error) {
        console.error('Get maintenance stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching maintenance statistics',
            error: error.message
        });
    }
};

// @desc    Get overdue maintenance
// @route   GET /api/maintenance/overdue
// @access  Private
const getOverdueMaintenance = async (req, res) => {
    try {
        const overdue = await Maintenance.find({
            status: 'scheduled',
            scheduled_date: { $lt: new Date() }
        })
        .populate('assigned_technician', 'username profile.first_name profile.last_name')
        // ❌ REMOVE wrong plant populate
        .sort({ scheduled_date: 1 });

        res.json({
            success: true,
            overdue,
            count: overdue.length
        });
    } catch (error) {
        console.error('Get overdue maintenance error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching overdue maintenance',
            error: error.message
        });
    }
};


module.exports = {
    getMaintenanceRecords,
    getMaintenanceRecord,
    createMaintenanceRecord,
    updateMaintenanceRecord,
    updateMaintenanceStatus,
    deleteMaintenanceRecord,
    getMaintenanceStats,
    getOverdueMaintenance
};