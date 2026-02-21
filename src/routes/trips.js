const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getTrips, createTrip, updateTripStatus } = require('../controllers/trips');
const router = express.Router();

router.route('/')
    .get(protect, getTrips)
    .post(protect, authorize('MANAGER', 'DISPATCHER'), createTrip);

router.route('/:id/status')
    .put(protect, authorize('MANAGER', 'DISPATCHER'), updateTripStatus);

module.exports = router;
