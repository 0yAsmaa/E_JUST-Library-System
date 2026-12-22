const db = require('../config/database');

// Get all posts
const getAllPosts = async () => {
    const [rows] = await db.query(
        `SELECT
            p.post_id,
            p.title,
            p.content,
            p.post_type,
            DATE_FORMAT(p.event_date, '%Y-%m-%d') AS event_date,
            p.created_at,
            u.full_name AS author_name
         FROM posts p
         JOIN users u ON p.author_id = u.user_id
         ORDER BY p.created_at DESC`
    );

    return rows;
};

// Get one post by ID
const getPostById = async (postId) => {
    const [rows] = await db.query(
        `SELECT
            p.*,
            DATE_FORMAT(p.event_date, '%Y-%m-%d') AS event_date,
            u.full_name AS author_name
         FROM posts p
         JOIN users u ON p.author_id = u.user_id
         WHERE p.post_id = ?`,
        [postId]
    );

    return rows[0];
};

// Create a new post
const createPost = async (post) => {
    const {
        title,
        content,
        post_type,
        event_date,
        author_id
    } = post;

    const [result] = await db.query(
        `INSERT INTO posts
        (title, content, post_type, event_date, author_id)
        VALUES (?, ?, ?, ?, ?)`,
        [title, content, post_type, event_date, author_id]
    );

    return result.insertId;
};

// Update an existing post
const updatePost = async (postId, post) => {
    const {
        title,
        content,
        post_type,
        event_date
    } = post;

    const [result] = await db.query(
        `UPDATE posts
         SET title = ?,
             content = ?,
             post_type = ?,
             event_date = ?
         WHERE post_id = ?`,
        [title, content, post_type, event_date, postId]
    );

    return result.affectedRows;
};

// Delete a post
// Delete an existing post
const deletePost = async (postId) => {
    const [result] = await db.query(
        'DELETE FROM posts WHERE post_id = ?',
        [postId]
    );

    return result.affectedRows;
};

module.exports = {
    getAllPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost
};