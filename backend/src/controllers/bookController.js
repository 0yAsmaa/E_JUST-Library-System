
const {
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getBooksByCategory,
    getAvailableBooks,
    getUnavailableBooks
} = require('../models/bookModel');

// Get all books
const getBooks = async (req, res) => {
    try {
        const books = await getAllBooks();

        res.status(200).json({
            message: 'Books retrieved successfully!',
            books: books
        });
    } catch (error) {
        console.error('Error retrieving books:', error.message);

        res.status(500).json({
            message: 'Server error while retrieving books.'
        });
    }
};

// Get books by category
const getBooksByCategoryController = async (req, res) => {
    try {
        const { category } = req.query;

        if (!category || !category.trim()) {
            return res.status(400).json({
                message: 'Please provide a category.'
            });
        }

        const books = await getBooksByCategory(category.trim());

        return res.status(200).json({
            message: 'Books by category retrieved successfully!',
            category: category.trim(),
            totalRecords: books.length,
            books
        });

    } catch (error) {
        console.error('Error retrieving books by category:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving books by category.'
        });
    }
};

// Get available books
const getAvailableBooksController = async (req, res) => {
    try {
        const books = await getAvailableBooks();

        return res.status(200).json({
            message: 'Available books retrieved successfully!',
            totalRecords: books.length,
            books
        });

    } catch (error) {
        console.error('Error retrieving available books:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving available books.'
        });
    }
};

// Get unavailable books
const getUnavailableBooksController = async (req, res) => {
    try {
        const books = await getUnavailableBooks();

        return res.status(200).json({
            message: 'Unavailable books retrieved successfully!',
            totalRecords: books.length,
            books
        });

    } catch (error) {
        console.error('Error retrieving unavailable books:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving unavailable books.'
        });
    }
};

// Get one book by ID
const getBook = async (req, res) => {
    try {
        const book = await getBookById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        res.status(200).json({
            message: 'Book retrieved successfully!',
            book: book
        });
    } catch (error) {
        console.error('Error retrieving book:', error.message);

        res.status(500).json({
            message: 'Server error while retrieving book.'
        });
    }
};

// Add a new book
const addBook = async (req, res) => {
    try {
        const {
            title,
            author,
            isbn,
            category,
            quantity,
            reorder_level
        } = req.body;

        // Check required fields
        if (!title || !author || quantity === undefined) {
            return res.status(400).json({
                message: 'Title, author, and quantity are required.'
            });
        }

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({
                message: 'Quantity must be a non-negative integer.'
            });
        }

        if (
            reorder_level !== undefined &&
            (!Number.isInteger(reorder_level) || reorder_level < 0)
        ) {
            return res.status(400).json({
                message: 'Reorder level must be a non-negative integer.'
            });
        }

        const bookId = await createBook({
            title,
            author,
            isbn,
            category,
            quantity,
            reorder_level
        });

        res.status(201).json({
            message: 'Book added successfully!',
            bookId: bookId
        });

    } catch (error) {
        console.error('Error adding book:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'A book with this ISBN already exists.'
            });
        }

        res.status(500).json({
            message: 'Server error while adding book.'
        });
    }
};


// Update an existing book
const editBook = async (req, res) => {
    try {
        const {
            title,
            author,
            isbn,
            category,
            quantity,
            reorder_level
        } = req.body;

        // Check required fields
        if (!title || !author || quantity === undefined) {
            return res.status(400).json({
                message: 'Title, author, and quantity are required.'
            });
        }

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({
                message: 'Quantity must be a non-negative integer.'
            });
        }

        if (
            reorder_level !== undefined &&
            (!Number.isInteger(reorder_level) || reorder_level < 0)
        ) {
            return res.status(400).json({
                message: 'Reorder level must be a non-negative integer.'
            });
        }

        const result = await updateBook(req.params.id, {
            title,
            author,
            isbn,
            category,
            quantity,
            reorder_level: reorder_level ?? 2
        });

        if (!result) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        res.status(200).json({
            message: 'Book updated successfully!'
        });

    } catch (error) {
        console.error('Error updating book:', error.message);

        if (error.code === 'QUANTITY_TOO_LOW') {
            return res.status(400).json({
                message: error.message
            });
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'A book with this ISBN already exists.'
            });
        }

        res.status(500).json({
            message: 'Server error while updating book.'
        });
    }
};


// Delete a book
const removeBook = async (req, res) => {
    try {
        const result = await deleteBook(req.params.id);

        if (result === 0) {
            return res.status(404).json({
                message: 'Book not found.'
            });
        }

        res.status(200).json({
            message: 'Book deleted successfully!'
        });

    } catch (error) {
        console.error('Error deleting book:', error.message);

        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                message: 'Cannot delete this book because it has borrowing records.'
            });
        }

        res.status(500).json({
            message: 'Server error while deleting book.'
        });
    }
};


module.exports = {
    getBooks,
    getBook,
    addBook,
    editBook,
    removeBook,
    getBooksByCategoryController,
    getAvailableBooksController,
    getUnavailableBooksController
};
