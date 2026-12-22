const {
    getAllPosts,
    createPost,
    updatePost,
    deletePost,
    getPostById
} = require('../models/postModel');

// Get all posts
const getPosts = async (req, res) => {
    try {
        const posts = await getAllPosts();

        return res.status(200).json({
            message: 'Posts retrieved successfully!',
            totalRecords: posts.length,
            posts
        });

    } catch (error) {
        console.error('Error retrieving posts:', error);

        return res.status(500).json({
            message: 'Server error while retrieving posts.'
        });
    }
};

// Get one post by ID
const getPost = async (req, res) => {
    try {
        const postId = Number(req.params.id);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: 'Invalid post ID.'
            });
        }

        const post = await getPostById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found.'
            });
        }

        return res.status(200).json({
            message: 'Post retrieved successfully!',
            post
        });

    } catch (error) {
        console.error('Error retrieving post:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving post.'
        });
    }
};

// Create a new post
const addPost = async (req, res) => {
    try {
        const { title, content, post_type, event_date } = req.body;

        if (!title || !content || !post_type) {
            return res.status(400).json({
                message: 'Please provide title, content, and post_type.'
            });
        }

        if (!['event', 'announcement'].includes(post_type)) {
            return res.status(400).json({
                message: 'Post type must be event or announcement.'
            });
        }

        if (post_type === 'event' && !event_date) {
            return res.status(400).json({
                message: 'Please provide an event date.'
            });
        }

        if (event_date && !/^\d{4}-\d{2}-\d{2}$/.test(event_date)) {
            return res.status(400).json({
                message: 'Event date must use YYYY-MM-DD format.'
            });
        }

        const postId = await createPost({
            title,
            content,
            post_type,
            event_date: event_date || null,
            author_id: req.user.userId
        });

        return res.status(201).json({
            message: 'Post created successfully!',
            postId
        });

    } catch (error) {
        console.error('Error creating post:', error);

        return res.status(500).json({
            message: 'Server error while creating post.'
        });
    }
};

// Update an existing post
const editPost = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, post_type, event_date } = req.body;

        if (!title || !content || !post_type) {
            return res.status(400).json({
                message: 'Please provide title, content, and post_type.'
            });
        }

        if (!['event', 'announcement'].includes(post_type)) {
            return res.status(400).json({
                message: 'Post type must be event or announcement.'
            });
        }

        if (post_type === 'event' && !event_date) {
            return res.status(400).json({
                message: 'Please provide an event date.'
            });
        }

        if (event_date && !/^\d{4}-\d{2}-\d{2}$/.test(event_date)) {
            return res.status(400).json({
                message: 'Event date must use YYYY-MM-DD format.'
            });
        }

        const updatedRows = await updatePost(id, {
            title,
            content,
            post_type,
            event_date: event_date || null
        });

        if (updatedRows === 0) {
            return res.status(404).json({
                message: 'Post not found.'
            });
        }

        return res.status(200).json({
            message: 'Post updated successfully!'
        });

    } catch (error) {
        console.error('Error updating post:', error);

        return res.status(500).json({
            message: 'Server error while updating post.'
        });
    }
};

// Delete an existing post
const removePost = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedRows = await deletePost(id);

        if (deletedRows === 0) {
            return res.status(404).json({
                message: 'Post not found.'
            });
        }

        return res.status(200).json({
            message: 'Post deleted successfully!'
        });

    } catch (error) {
        console.error('Error deleting post:', error);

        return res.status(500).json({
            message: 'Server error while deleting post.'
        });
    }
};

module.exports = {
    getPosts,
    addPost,
    editPost,
    removePost,
    getPost
};