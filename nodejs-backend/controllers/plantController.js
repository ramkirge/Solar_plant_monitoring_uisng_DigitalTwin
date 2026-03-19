// controllers/plantController.js
const Plant = require('../models/Plant');

// @desc    Get all plants
// @route   GET /api/plants
// @access  Private
const getPlants = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, search } = req.query;
        
        const filter = { is_active: true };
        if (status) filter['operational.status'] = status;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { code: { $regex: search, $options: 'i' } },
                { 'location.city': { $regex: search, $options: 'i' } }
            ];
        }

        const plants = await Plant.find(filter)
            .populate('created_by', 'username profile.first_name profile.last_name')
            .populate('authorized_users.user', 'username profile.first_name profile.last_name')
            .sort({ name: 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Plant.countDocuments(filter);

        res.json({
            success: true,
            plants,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get plants error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching plants',
            error: error.message
        });
    }
};

// @desc    Get plant by ID
// @route   GET /api/plants/:id
// @access  Private
const getPlant = async (req, res) => {
    try {
        const plant = await Plant.findById(req.params.id)
            .populate('created_by', 'username profile.first_name profile.last_name')
            .populate('authorized_users.user', 'username profile.first_name profile.last_name role');

        if (!plant) {
            return res.status(404).json({
                success: false,
                message: 'Plant not found'
            });
        }

        res.json({
            success: true,
            plant
        });
    } catch (error) {
        console.error('Get plant error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching plant',
            error: error.message
        });
    }
};

// @desc    Create plant
// @route   POST /api/plants
// @access  Private/Admin
const createPlant = async (req, res) => {
    try {
        const plantData = {
            ...req.body,
            created_by: req.user._id
        };

        const plant = new Plant(plantData);
        await plant.save();

        // Populate for response
        await plant.populate('created_by', 'username profile.first_name profile.last_name');

        res.status(201).json({
            success: true,
            message: 'Plant created successfully',
            plant
        });
    } catch (error) {
        console.error('Create plant error:', error);
        res.status(400).json({
            success: false,
            message: 'Error creating plant',
            error: error.message
        });
    }
};

// @desc    Update plant
// @route   PUT /api/plants/:id
// @access  Private/Admin
const updatePlant = async (req, res) => {
    try {
        const plant = await Plant.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        .populate('created_by', 'username profile.first_name profile.last_name')
        .populate('authorized_users.user', 'username profile.first_name profile.last_name');

        if (!plant) {
            return res.status(404).json({
                success: false,
                message: 'Plant not found'
            });
        }

        res.json({
            success: true,
            message: 'Plant updated successfully',
            plant
        });
    } catch (error) {
        console.error('Update plant error:', error);
        res.status(400).json({
            success: false,
            message: 'Error updating plant',
            error: error.message
        });
    }
};
// @desc Delete plant
// @route DELETE /api/plants/:id
// @access Super Admin, Admin
const deletePlant = async (req, res) => {
    try {
        const plant = await Plant.findById(req.params.id);

        if (!plant) {
            return res.status(404).json({
                success: false,
                message: "Plant not found"
            });
        }

        await plant.deleteOne();

        res.json({
            success: true,
            message: "Plant deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting plant",
            error: error.message
        });
    }
};


// @desc    Add authorized user to plant
// @route   POST /api/plants/:id/authorize-user
// @access  Private/Admin
const authorizeUser = async (req, res) => {
    try {
        const { userId, role } = req.body;

        const plant = await Plant.findByIdAndUpdate(
            req.params.id,
            {
                $addToSet: {
                    authorized_users: {
                        user: userId,
                        role: role || 'viewer',
                        assigned_date: new Date()
                    }
                }
            },
            { new: true }
        )
        .populate('authorized_users.user', 'username profile.first_name profile.last_name role');

        if (!plant) {
            return res.status(404).json({
                success: false,
                message: 'Plant not found'
            });
        }

        res.json({
            success: true,
            message: 'User authorized successfully',
            plant
        });
    } catch (error) {
        console.error('Authorize user error:', error);
        res.status(400).json({
            success: false,
            message: 'Error authorizing user',
            error: error.message
        });
    }
};

// @desc    Remove authorized user from plant
// @route   DELETE /api/plants/:id/authorize-user/:userId
// @access  Private/Admin
const removeAuthorizedUser = async (req, res) => {
    try {
        const plant = await Plant.findByIdAndUpdate(
            req.params.id,
            {
                $pull: {
                    authorized_users: { user: req.params.userId }
                }
            },
            { new: true }
        )
        .populate('authorized_users.user', 'username profile.first_name profile.last_name role');

        if (!plant) {
            return res.status(404).json({
                success: false,
                message: 'Plant not found'
            });
        }

        res.json({
            success: true,
            message: 'User authorization removed successfully',
            plant
        });
    } catch (error) {
        console.error('Remove authorized user error:', error);
        res.status(400).json({
            success: false,
            message: 'Error removing user authorization',
            error: error.message
        });
    }
};

// @desc    Get plant statistics
// @route   GET /api/plants/stats/overview
// @access  Private
const getPlantStats = async (req, res) => {
    try {
        const totalPlants = await Plant.countDocuments({ is_active: true });
        const operationalPlants = await Plant.countDocuments({ 'operational.status': 'operational' });
        const maintenancePlants = await Plant.countDocuments({ 'operational.status': 'maintenance' });
        const totalCapacity = await Plant.aggregate([
            { $match: { is_active: true } },
            { $group: { _id: null, total: { $sum: '$specifications.capacity' } } }
        ]);

        res.json({
            success: true,
            stats: {
                total_plants: totalPlants,
                operational_plants: operationalPlants,
                maintenance_plants: maintenancePlants,
                total_capacity: totalCapacity[0]?.total || 0
            }
        });
    } catch (error) {
        console.error('Get plant stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching plant statistics',
            error: error.message
        });
    }
};

module.exports = {
    getPlants,
    getPlant,
    createPlant,
    updatePlant,
    deletePlant,
    authorizeUser,
    removeAuthorizedUser,
    getPlantStats,
    
};