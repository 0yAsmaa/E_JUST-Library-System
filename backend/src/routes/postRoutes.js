const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getPosts,
    addPost,
    editPost,
    removePost,
    getPost
} = require('../controllers/postController');

// Students and librarians can view posts
router.get(
    '/',
    authenticateToken,
    getPosts
);

// Students and librarians can view one post
router.get('/:id', authenticateToken, getPost);

// Only librarians can create posts
router.post(
    '/',
    authenticateToken,
    authorizeRoles('librarian'),
    addPost
);

// Only librarians can update posts
router.put(
    '/:id',
    authenticateToken,
    authorizeRoles('librarian'),
    editPost
);

// Only librarians can delete posts
router.delete(
    '/:id',
    authenticateToken,
    authorizeRoles('librarian'),
    removePost
);

module.exports = router;