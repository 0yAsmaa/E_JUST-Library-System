
const express = require('express');

const router = express.Router();

const {
    register,
    login,
    getProfile,
    changePassword,
    editProfile
} = require('../controllers/authController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Student registration
router.post('/register', register);

// Student and librarian login
router.post('/login', login);

// Any authenticated user can access their profile
router.get('/profile', authenticateToken, getProfile);

// Update profile (logged-in users only)
router.put(
    '/profile',
    authenticateToken,
    editProfile
);

// Change password (logged-in users only)
router.put(
    '/change-password',
    authenticateToken,
    changePassword
);

// Only librarians can access this route
router.get(
    '/librarian-test',
    authenticateToken,
    authorizeRoles('librarian'),
    (req, res) => {
        res.status(200).json({
            message: 'Welcome, librarian!'
        });
    }
);

module.exports = router;
