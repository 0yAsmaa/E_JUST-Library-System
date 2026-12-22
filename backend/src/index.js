
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const reportRoutes = require('./routes/reportRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Serve frontend files
app.use(express.static(path.join(__dirname, '../../frontend')));


// API routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrows', borrowRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/posts', postRoutes);

// Start server
async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log('MySQL connected successfully!');

        connection.release();

        app.listen(process.env.PORT || 5000, () => {
            console.log(
                `Server running on port ${process.env.PORT || 5000}`
            );
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
    }
}

startServer();
