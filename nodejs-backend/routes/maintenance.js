const express = require('express');
const {
    getMaintenanceRecords,
    getMaintenanceStats,
    getOverdueMaintenance,
    getMaintenanceRecord,
    createMaintenanceRecord,
    updateMaintenanceRecord,
    updateMaintenanceStatus,
    deleteMaintenanceRecord
} = require('../controllers/maintenanceController');

const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require full authentication
router.use(auth);

router.get('/', getMaintenanceRecords);

// Stats (super_admin, admin)
router.get('/stats', requireRole(['super_admin', 'admin']), getMaintenanceStats);

// Overdue records (super_admin, admin)
router.get('/overdue', requireRole(['super_admin', 'admin']), getOverdueMaintenance);

// Get single maintenance record (all roles)
router.get('/:id', getMaintenanceRecord);

// Create maintenance (super_admin, admin)
router.post('/', requireRole(['super_admin', 'admin']), createMaintenanceRecord);

// Update full record (super_admin, admin)
router.put('/:id', requireRole(['super_admin', 'admin']), updateMaintenanceRecord);

// Update status (super_admin, admin, technician)
router.patch('/:id/status', requireRole(['super_admin', 'admin', 'technician']), updateMaintenanceStatus);

// Only super_admin + admin can delete
router.delete('/:id', requireRole(['super_admin', 'admin']), deleteMaintenanceRecord);

module.exports = router;
