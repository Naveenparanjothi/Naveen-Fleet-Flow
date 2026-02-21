const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getDrivers, createDriver, updateDriverStatus, updateDriver, deleteDriver } = require('../controllers/drivers');
const router = express.Router();

router.route('/')
    .get(protect, getDrivers)
    .post(protect, authorize('MANAGER', 'SAFETY_OFFICER'), createDriver);

router.route('/:id/status')
    .put(protect, authorize('MANAGER', 'SAFETY_OFFICER'), updateDriverStatus);

router.route('/:id')
    .put(protect, authorize('MANAGER', 'SAFETY_OFFICER'), updateDriver)
    .delete(protect, authorize('MANAGER'), deleteDriver);

module.exports = router;
