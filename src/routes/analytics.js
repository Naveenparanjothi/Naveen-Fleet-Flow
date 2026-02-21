const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getDashboardStats, getFinancialStats } = require('../controllers/analytics');
const router = express.Router();

router.get('/dashboard', protect, getDashboardStats);
router.get('/financials', protect, authorize('MANAGER', 'FINANCIAL_ANALYST'), getFinancialStats);

module.exports = router;
