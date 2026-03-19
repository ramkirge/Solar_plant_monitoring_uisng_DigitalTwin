// routes/users.js
const express = require('express');
const {
    getUsers,
    getUser,
    updateUser,
    deleteUser,
    getTechnicians,
    createUser,
    getOperators
} = require('../controllers/userController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes are protected and require admin role
router.use(auth);
router.use(requireRole(['super_admin', 'admin']));

router.get('/', getUsers);
router.get('/technicians', getTechnicians);
router.get('/operators', getOperators);
router.get('/:id', getUser);
router.post('/create', requireRole(['super_admin', 'admin']), createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;