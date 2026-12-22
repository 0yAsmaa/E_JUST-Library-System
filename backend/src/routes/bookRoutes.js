
const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const bookController = require('../controllers/bookController');

// Get all books
router.get(
    '/',
    authenticateToken,
    bookController.getBooks
);

// Get books by category
router.get(
    '/category',
    authenticateToken,
    bookController.getBooksByCategoryController
);

// Get available books
router.get(
    '/available',
    authenticateToken,
    bookController.getAvailableBooksController
);

// Get unavailable books
router.get(
    '/unavailable',
    authenticateToken,
    bookController.getUnavailableBooksController
);

// Get one book
router.get(
    '/:id',
    authenticateToken,
    bookController.getBook
);

// Add a book (librarians only)
router.post(
    '/',
    authenticateToken,
    authorizeRoles('librarian'),
    bookController.addBook
);

// Update a book (librarians only)
router.put(
    '/:id',
    authenticateToken,
    authorizeRoles('librarian'),
    bookController.editBook
);

// Delete a book (librarians only)
router.delete(
    '/:id',
    authenticateToken,
    authorizeRoles('librarian'),
    bookController.removeBook
);

module.exports = router;
