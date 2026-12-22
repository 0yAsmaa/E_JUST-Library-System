const db = require('../config/database');

// Get borrowing reports within a date range
const getBorrowingReport = async (startDate, endDate) => {
    const [rows] = await db.query(
        `SELECT
            br.borrow_id,
            DATE_FORMAT(br.request_date, '%Y-%m-%d') AS request_date,
DATE_FORMAT(br.borrow_date, '%Y-%m-%d') AS borrow_date,
DATE_FORMAT(br.due_date, '%Y-%m-%d') AS due_date,
DATE_FORMAT(br.return_date, '%Y-%m-%d') AS return_date,
            br.status,
            u.full_name,
            u.student_id,
            u.national_id,
            b.title,
            b.author,
            b.isbn
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         WHERE br.request_date BETWEEN ? AND ?
         ORDER BY br.request_date DESC`,
        [startDate, endDate]
    );

    return rows;
};

// Get borrowing report for a specific day
const getDailyBorrowingReport = async (date) => {
    const [rows] = await db.query(
        `SELECT
            br.borrow_id,
            DATE_FORMAT(br.request_date, '%Y-%m-%d') AS request_date,
            DATE_FORMAT(br.borrow_date, '%Y-%m-%d') AS borrow_date,
            DATE_FORMAT(br.due_date, '%Y-%m-%d') AS due_date,
            DATE_FORMAT(br.return_date, '%Y-%m-%d') AS return_date,
            br.status,
            u.full_name,
            u.student_id,
            b.title,
            b.author,
            b.isbn
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         WHERE br.request_date = ?
         ORDER BY br.created_at DESC`,
        [date]
    );

    return rows;
};

// Get borrowing report within a week
const getWeeklyBorrowingReport = async (startDate, endDate) => {
    const [rows] = await db.query(
        `SELECT
            br.borrow_id,
            DATE_FORMAT(br.request_date, '%Y-%m-%d') AS request_date,
            DATE_FORMAT(br.borrow_date, '%Y-%m-%d') AS borrow_date,
            DATE_FORMAT(br.due_date, '%Y-%m-%d') AS due_date,
            DATE_FORMAT(br.return_date, '%Y-%m-%d') AS return_date,
            br.status,
            u.full_name,
            u.student_id,
            b.title,
            b.author,
            b.isbn
         FROM borrow_records br
         JOIN users u ON br.user_id = u.user_id
         JOIN books b ON br.book_id = b.book_id
         WHERE br.request_date BETWEEN ? AND ?
         ORDER BY br.request_date DESC`,
        [startDate, endDate]
    );

    return rows;
};

// Get books with low stock
const getLowStockBooks = async () => {
    const [rows] = await db.query(
        `SELECT
            book_id,
            title,
            author,
            isbn,
            category,
            quantity,
            available_quantity,
            reorder_level
         FROM books
         WHERE available_quantity <= reorder_level
         ORDER BY available_quantity ASC`
    );

    return rows;
};

module.exports = {
    getBorrowingReport,
    getDailyBorrowingReport,
    getWeeklyBorrowingReport,
    getLowStockBooks
};