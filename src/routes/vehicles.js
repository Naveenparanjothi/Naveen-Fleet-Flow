const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getVehicles, createVehicle, updateVehicleStatus, updateVehicle, deleteVehicle } = require('../controllers/vehicles');
const router = express.Router();

router.route('/')
    .get(protect, getVehicles)
    .post(protect, authorize('MANAGER', 'DISPATCHER'), createVehicle);

router.route('/:id/status')
    .put(protect, authorize('MANAGER', 'DISPATCHER'), updateVehicleStatus);

router.route('/:id')
    .put(protect, authorize('MANAGER', 'DISPATCHER'), updateVehicle)
    .delete(protect, authorize('MANAGER'), deleteVehicle);

module.exports = router;
