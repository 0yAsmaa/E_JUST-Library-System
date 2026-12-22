const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    requestBorrow,
    getMyBorrowRequests,
    getAllRequests,
    reviewRequest,
    returnBook,
    getOverdueRequests,
    getCurrentlyBorrowedBooksController
} = require('../controllers/borrowController');

// Student submits a borrowing request
router.post(
    '/',
    authenticateToken,
    authorizeRoles('student'),
    requestBorrow
);

// Student views their own borrowing requests
router.get(
    '/my-requests',
    authenticateToken,
    authorizeRoles('student'),
    getMyBorrowRequests
);

// Librarian views all borrowing requests
router.get(
    '/',
    authenticateToken,
    authorizeRoles('librarian'),
    getAllRequests
);

// Librarian approves or rejects a borrowing request
router.put(
    '/:id/review',
    authenticateToken,
    authorizeRoles('librarian'),
    reviewRequest
);

// Librarian returns a borrowed book
router.put(
    '/:id/return',
    authenticateToken,
    authorizeRoles('librarian'),
    returnBook
);

router.get(
    '/overdue',
    authenticateToken,
    authorizeRoles('librarian'),
    getOverdueRequests
);

// Librarian views currently borrowed books
router.get(
    '/currently-borrowed',
    authenticateToken,
    authorizeRoles('librarian'),
    getCurrentlyBorrowedBooksController
);

module.exports = router;
