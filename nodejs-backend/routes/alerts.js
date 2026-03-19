// routes/alerts.js
const express = require('express');
const {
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
} = require('../controllers/alertController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

// Public alert routes (for all authenticated users)
router.get('/', getAlerts);
router.get('/stats', getAlertStats);
router.get('/critical', getCriticalAlerts);
router.get('/dashboard', getDashboardAlerts);
router.get('/:id', getAlert);

// Alert action routes
router.patch('/:id/acknowledge', requireRole(['super_admin', 'admin', 'technician']), acknowledgeAlert);
router.patch('/:id/resolve', requireRole(['super_admin', 'admin', 'technician']), resolveAlert);
router.patch('/:id/assign', requireRole(['super_admin', 'admin']), assignAlert);
router.patch('/:id/escalate',  requireRole(['super_admin', 'admin']),escalateAlert);

// Admin-only routes
router.post('/', requireRole(['super_admin', 'admin']), createAlert);
router.put('/:id', requireRole(['super_admin', 'admin']), updateAlert);
router.delete('/:id', requireRole(['super_admin', 'admin']), deleteAlert);
router.patch('/:id/dismiss', requireRole(['super_admin', 'admin']), dismissAlert);

module.exports = router;