const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getFuelLogs, addFuelLog, getMaintenanceLogs, addMaintenanceLog } = require('../controllers/logs');
const router = express.Router();

router.route('/fuel')
    .get(protect, getFuelLogs)
    .post(protect, authorize('MANAGER', 'DISPATCHER'), addFuelLog);

router.route('/maintenance')
    .get(protect, getMaintenanceLogs)
    .post(protect, authorize('MANAGER', 'DISPATCHER'), addMaintenanceLog);

module.exports = router;
