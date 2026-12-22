
const db = require('../config/database');

// Create a new borrowing request
const createBorrowRequest = async (borrow) => {
    const {
        user_id,
        book_id,
        request_date,
        borrow_date,
        due_date
    } = borrow;

    const [result] = await db.query(
        `INSERT INTO borrow_records
        (user_id, book_id, request_date, borrow_date, due_date, status)
        VALUES (?, ?, ?, ?, ?, 'pending')`,
        [
            user_id,
            book_id,
            request_date,
            borrow_date,
            due_date
        ]
    );

    return result.insertId;
};

// Find all borrowing requests made by a student
const getBorrowRequestsByUser = async (userId) => {
    const [rows] = await db.query(
        `SELECT
            br.*,
            b.title,
            b.author,
            b.isbn
         FROM borrow_records br
         JOIN books b ON br.book_id = b.book_id
         WHERE br.user_id = ?
         ORDER BY br.created_at DESC`,
        [userId]
    );

    return rows;
};

// Find all borrowing requests
const getAllBorrowRequests = async () => {
    const [rows] = await db.query(
        `SELECT
            br.*,
            u.full_name,
            u.student_id,
            b.title,
            b.author
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         ORDER BY br.created_at DESC`
    );

    return rows;
};

// Update the status of a borrowing request

const reviewBorrowRequest = async (borrowId, status) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Find the borrowing request and lock it
        const [requests] = await connection.query(
            `SELECT * FROM borrow_records
             WHERE borrow_id = ?
             FOR UPDATE`,
            [borrowId]
        );

        if (requests.length === 0) {
            throw new Error('REQUEST_NOT_FOUND');
        }

        const request = requests[0];

        // Only pending requests can be reviewed
        if (request.status !== 'pending') {
            throw new Error('REQUEST_ALREADY_REVIEWED');
        }

        // If approved, check and update book availability
        if (status === 'approved') {
            const [books] = await connection.query(
                `SELECT available_quantity FROM books
                 WHERE book_id = ?
                 FOR UPDATE`,
                [request.book_id]
            );

            if (books.length === 0) {
                throw new Error('BOOK_NOT_FOUND');
            }

            if (books[0].available_quantity <= 0) {
                throw new Error('BOOK_UNAVAILABLE');
            }

            await connection.query(
                `UPDATE books
                 SET available_quantity = available_quantity - 1
                 WHERE book_id = ?`,
                [request.book_id]
            );
        }

        // Update the request status
        await connection.query(
            `UPDATE borrow_records
             SET status = ?
             WHERE borrow_id = ?`,
            [status, borrowId]
        );

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

const returnBorrowedBook = async (borrowId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [requests] = await connection.query(
            `SELECT * FROM borrow_records
             WHERE borrow_id = ?
             FOR UPDATE`,
            [borrowId]
        );

        if (requests.length === 0) {
            throw new Error('REQUEST_NOT_FOUND');
        }

        const request = requests[0];

        if (!['approved', 'overdue'].includes(request.status)) {
    throw new Error('REQUEST_NOT_RETURNABLE');
}

        await connection.query(
            `UPDATE borrow_records
             SET status = 'returned',
                 return_date = CURDATE()
             WHERE borrow_id = ?`,
            [borrowId]
        );

        await connection.query(
            `UPDATE books
             SET available_quantity = available_quantity + 1
             WHERE book_id = ?`,
            [request.book_id]
        );

        await connection.commit();
        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Find all overdue borrowing records
const getOverdueBorrowRequests = async () => {
    const [rows] = await db.query(
        `SELECT
            br.*,
            u.full_name,
            u.student_id,
            b.title,
            b.author,
            b.isbn
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         WHERE br.status = 'overdue'
         ORDER BY br.due_date ASC`
    );

    return rows;
};

// Automatically mark overdue borrowing requests
const updateOverdueBorrowRequests = async () => {
    const [result] = await db.query(
        `UPDATE borrow_records
         SET status = 'overdue'
         WHERE status = 'approved'
         AND due_date < CURDATE()`
    );

    return result.affectedRows;
};

// Get currently borrowed books
const getCurrentlyBorrowedBooks = async () => {
    const [rows] = await db.query(
        `SELECT
            br.borrow_id,
            br.user_id,
            u.full_name,
            br.book_id,
            b.title,
            b.author,
            br.borrow_date,
            br.due_date,
            br.status
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         WHERE br.status IN ('approved', 'overdue')
         ORDER BY br.due_date ASC`
    );

    return rows;
};

// Export all functions
module.exports = {
    createBorrowRequest,
    getBorrowRequestsByUser,
    getAllBorrowRequests,
    reviewBorrowRequest,
    returnBorrowedBook,
    getOverdueBorrowRequests,
    updateOverdueBorrowRequests,
    getCurrentlyBorrowedBooks
};

