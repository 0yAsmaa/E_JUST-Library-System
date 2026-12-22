
const db = require('../config/database');

// Get all books
const getAllBooks = async () => {
    const [rows] = await db.query(
        'SELECT * FROM books ORDER BY created_at DESC'
    );

    return rows;
};

// Get books by category
const getBooksByCategory = async (category) => {
    const [rows] = await db.query(
        `SELECT *
         FROM books
         WHERE category = ?
         ORDER BY title ASC`,
        [category]
    );

    return rows;
};

// Get available books
const getAvailableBooks = async () => {
    const [rows] = await db.query(
        `SELECT *
         FROM books
         WHERE available_quantity > 0
         ORDER BY title ASC`
    );

    return rows;
};

// Get unavailable books
const getUnavailableBooks = async () => {
    const [rows] = await db.query(
        `SELECT *
         FROM books
         WHERE available_quantity = 0
         ORDER BY title ASC`
    );

    return rows;
};

// Get one book by its ID
const getBookById = async (id) => {
    const [rows] = await db.query(
        'SELECT * FROM books WHERE book_id = ?',
        [id]
    );

    return rows[0];
};

// Add a new book
const createBook = async (book) => {
    const {
        title,
        author,
        isbn,
        category,
        quantity,
        reorder_level
    } = book;

    const [result] = await db.query(
        `INSERT INTO books
        (title, author, isbn, category, quantity,
         available_quantity, reorder_level)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            title,
            author,
            isbn || null,
            category || null,
            quantity,
            quantity,
            reorder_level ?? 2
        ]
    );

    return result.insertId;
};


// Update an existing book
const updateBook = async (id, book) => {
    const {
        title,
        author,
        isbn,
        category,
        quantity,
        reorder_level
    } = book;

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Get the current book and lock it during the update
        const [rows] = await connection.query(
            'SELECT quantity, available_quantity FROM books WHERE book_id = ? FOR UPDATE',
            [id]
        );

        if (rows.length === 0) {
            await connection.rollback();
            return null;
        }

        // Calculate how many copies are currently borrowed
        const borrowedCopies =
            rows[0].quantity - rows[0].available_quantity;

        // Prevent reducing the total below borrowed copies
        if (quantity < borrowedCopies) {
            const error = new Error(
                'Quantity cannot be less than the number of borrowed copies.'
            );
            error.code = 'QUANTITY_TOO_LOW';
            throw error;
        }

        // Recalculate available copies
        const newAvailableQuantity = quantity - borrowedCopies;

        await connection.query(
            `UPDATE books
             SET title = ?, author = ?, isbn = ?, category = ?,
                 quantity = ?, available_quantity = ?, reorder_level = ?
             WHERE book_id = ?`,
            [
                title,
                author,
                isbn || null,
                category || null,
                quantity,
                newAvailableQuantity,
                reorder_level,
                id
            ]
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


// Delete a book
const deleteBook = async (id) => {
    const [result] = await db.query(
        'DELETE FROM books WHERE book_id = ?',
        [id]
    );

    return result.affectedRows;
};


module.exports = {
    getAllBooks,
    getBookById,
    getBooksByCategory,
    getAvailableBooks,
    getUnavailableBooks,
    createBook,
    updateBook,
    deleteBook
};
