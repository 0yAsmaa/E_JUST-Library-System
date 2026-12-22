const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getBorrowingReportByDate,
    getDailyBorrowingReportByDate,
    getWeeklyBorrowingReportByDate,
    getLowStockBooksReport
} = require('../controllers/reportController');

// Get borrowing report by date range
router.get(
    '/borrowings',
    authenticateToken,
    authorizeRoles('librarian'),
    getBorrowingReportByDate
);

// Get daily borrowing report
router.get(
    '/daily',
    authenticateToken,
    authorizeRoles('librarian'),
    getDailyBorrowingReportByDate
);

// Get weekly borrowing report
router.get(
    '/weekly',
    authenticateToken,
    authorizeRoles('librarian'),
    getWeeklyBorrowingReportByDate
);

// Get low-stock books report
router.get(
    '/low-stock',
    authenticateToken,
    authorizeRoles('librarian'),
    getLowStockBooksReport
);

module.exports = router;