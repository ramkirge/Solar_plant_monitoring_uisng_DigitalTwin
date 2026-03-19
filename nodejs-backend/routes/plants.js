// routes/plants.js
const express = require('express');
const {
    getPlants,
    getPlant,
    createPlant,
    updatePlant,
    authorizeUser,
    removeAuthorizedUser,
    getPlantStats,
    deletePlant
} = require('../controllers/plantController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

router.get('/', getPlants);
router.get('/stats', getPlantStats);
router.get('/:id', getPlant);

// Create, update, and user management require admin role
router.post('/', requireRole(['super_admin', 'admin']), createPlant);
router.put('/:id', requireRole(['super_admin', 'admin']), updatePlant);
router.delete('/:id', requireRole(['super_admin', 'admin']), deletePlant);
//autorize user for plants
router.post('/:id/authorize-user', requireRole(['super_admin', 'admin']), authorizeUser);
router.delete('/:id/authorize-user/:userId', requireRole(['super_admin', 'admin']), removeAuthorizedUser);

module.exports = router;    