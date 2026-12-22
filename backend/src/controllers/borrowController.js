
const db = require('../config/database');

const {
    createBorrowRequest,
    getBorrowRequestsByUser,
    getAllBorrowRequests,
    reviewBorrowRequest,
    returnBorrowedBook,
    getOverdueBorrowRequests,
    updateOverdueBorrowRequests,
    getCurrentlyBorrowedBooks
} = require('../models/borrowModel');

// Student submits a borrowing request
const requestBorrow = async (req, res) => {
    try {
        const { book_id, borrow_date, due_date } = req.body;

        // Check required information
        if (!book_id || !borrow_date || !due_date) {
            return res.status(400).json({
                message: 'Please provide book ID, borrow date, and due date.'
            });
        }

        // Validate book ID
        if (!Number.isInteger(Number(book_id)) || Number(book_id) <= 0) {
            return res.status(400).json({
                message: 'Invalid book ID.'
            });
        }

        // Validate dates
        const borrowDate = new Date(borrow_date);
        const dueDate = new Date(due_date);

        if (
            Number.isNaN(borrowDate.getTime()) ||
            Number.isNaN(dueDate.getTime()) ||
            dueDate <= borrowDate ||
            borrowDate.toISOString().slice(0, 10) !== borrow_date ||
            dueDate.toISOString().slice(0, 10) !== due_date
        ) {
            return res.status(400).json({
                message: 'Please provide valid dates. The due date must be after the borrow date.'
            });
        }

        // Check whether the book exists and has available copies
        const [books] = await db.query(
            'SELECT * FROM books WHERE book_id = ?',
            [book_id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        if (books[0].available_quantity <= 0) {
            return res.status(400).json({
                message: 'This book is currently unavailable.'
            });
        }

        // Get the logged-in student's ID from the token
        const userId = req.user.userId;

        // Get today's date
        const today = new Date();
        const requestDate = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0')
        ].join('-');

        // Save the borrowing request
        const borrowId = await createBorrowRequest({
            user_id: userId,
            book_id,
            request_date: requestDate,
            borrow_date,
            due_date
        });

        return res.status(201).json({
            message: 'Borrowing request submitted successfully!',
            borrowId
        });

    } catch (error) {
        console.error('Error submitting borrowing request:', error);

        return res.status(500).json({
            message: 'Server error while submitting borrowing request.'
        });
    }
};


// Student views their own borrowing requests
const getMyBorrowRequests = async (req, res) => {
    try {
        const userId = req.user.userId;

        const requests = await getBorrowRequestsByUser(userId);

        return res.status(200).json({
            message: 'Your borrowing requests retrieved successfully!',
            requests
        });

    } catch (error) {
        console.error('Error retrieving student requests:', error);

        return res.status(500).json({
            message: 'Server error while retrieving your requests.'
        });
    }
};


// Librarian views all borrowing requests
const getAllRequests = async (req, res) => {
    try {
        const requests = await getAllBorrowRequests();

        return res.status(200).json({
            message: 'All borrowing requests retrieved successfully!',
            requests
        });

    } catch (error) {
        console.error('Error retrieving all requests:', error);

        return res.status(500).json({
            message: 'Server error while retrieving borrowing requests.'
        });
    }
};


// Librarian approves or rejects a borrowing request
const reviewRequest = async (req, res) => {
    try {
        const borrowId = Number(req.params.id);
        const { status } = req.body;

        // Validate borrowing request ID
        if (!Number.isInteger(borrowId) || borrowId <= 0) {
            return res.status(400).json({
                message: 'Invalid borrowing request ID.'
            });
        }

        // Only approved or rejected statuses are allowed
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be approved or rejected.'
            });
        }

        await reviewBorrowRequest(borrowId, status);

        return res.status(200).json({
            message: `Borrowing request ${status} successfully!`
        });

    } catch (error) {
        console.error('Error reviewing borrowing request:', error);

        if (error.message === 'REQUEST_NOT_FOUND') {
            return res.status(404).json({
                message: 'Borrowing request not found.'
            });
        }

        if (error.message === 'REQUEST_ALREADY_REVIEWED') {
            return res.status(400).json({
                message: 'This request has already been reviewed.'
            });
        }

        if (error.message === 'BOOK_NOT_FOUND') {
            return res.status(404).json({
                message: 'The requested book no longer exists.'
            });
        }

        if (error.message === 'BOOK_UNAVAILABLE') {
            return res.status(400).json({
                message: 'No available copies of this book remain.'
            });
        }

        return res.status(500).json({
            message: 'Server error while reviewing borrowing request.'
        });
    }
};

const returnBook = async (req, res) => {
    try {
        const borrowId = Number(req.params.id);

        if (!Number.isInteger(borrowId) || borrowId <= 0) {
            return res.status(400).json({
                message: 'Invalid borrowing request ID.'
            });
        }

        await returnBorrowedBook(borrowId);

        return res.status(200).json({
            message: 'Book returned successfully!'
        });

    } catch (error) {
        console.error('Error returning book:', error);

        if (error.message === 'REQUEST_NOT_FOUND') {
            return res.status(404).json({
                message: 'Borrowing request not found.'
            });
        }

        if (error.message === 'REQUEST_NOT_RETURNABLE') {
            return res.status(400).json({
                message: 'This borrowing request cannot be returned.'
            });
        }

        return res.status(500).json({
            message: 'Server error while returning book.'
        });
    }
};

// Get all overdue borrowing requests
const getOverdueRequests = async (req, res) => {
    try {
        // First, update the statuses of overdue requests
        const updatedCount = await updateOverdueBorrowRequests();

        // Then, retrieve all overdue requests
        const requests = await getOverdueBorrowRequests();

        return res.status(200).json({
            message: 'Overdue borrowing requests retrieved successfully!',
            updatedCount,
            requests
        });

    } catch (error) {
        console.error('Error retrieving overdue requests:', error);

        return res.status(500).json({
            message: 'Server error while retrieving overdue requests.'
        });
    }
};

// Get currently borrowed books
const getCurrentlyBorrowedBooksController = async (req, res) => {
    try {
        const books = await getCurrentlyBorrowedBooks();

        return res.status(200).json({
            message: 'Currently borrowed books retrieved successfully!',
            totalRecords: books.length,
            books
        });

    } catch (error) {
        console.error('Error retrieving borrowed books:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving borrowed books.'
        });
    }
};

module.exports = {
    requestBorrow,
    getMyBorrowRequests,
    getAllRequests,
    reviewRequest,
    returnBook,
    getOverdueRequests,
    getCurrentlyBorrowedBooksController
};


