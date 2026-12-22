
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const {
    getUserByEmail,
    createUser,
    getUserById,
    updateUserPassword,
    updateUserProfile
} = require('../models/userModel');


// ==========================================
// STUDENT REGISTRATION
// ==========================================

const register = async (req, res) => {
    try {
        const {
            full_name,
            student_id,
            national_id,
            gender,
            date_of_birth,
            email,
            password,
            confirm_password
        } = req.body;

        // Check that all required fields are provided
        if (
            !full_name ||
            !student_id ||
            !national_id ||
            !gender ||
            !date_of_birth ||
            !email ||
            !password ||
            !confirm_password
        ) {
            return res.status(400).json({
                message: 'Please fill in all required fields.'
            });
        }

        // Check password confirmation
        if (password !== confirm_password) {
            return res.status(400).json({
                message: 'Passwords do not match.'
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters.'
            });
        }

        // Validate gender
        if (!['male', 'female'].includes(gender)) {
            return res.status(400).json({
                message: 'Invalid gender.'
            });
        }

        // Check if email already exists
        const existingUser = await getUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                message: 'Email is already registered.'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create the student account
        const userId = await createUser({
            full_name,
            student_id,
            national_id,
            gender,
            date_of_birth,
            email,
            password: hashedPassword,
            role: 'student'
        });

        return res.status(201).json({
            message: 'Student registered successfully!',
            userId
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Student ID or National ID is already registered.'
            });
        }

        console.error('Registration error:', error.message);

        return res.status(500).json({
            message: 'Something went wrong during registration.'
        });
    }
};


// ==========================================
// LOGIN
// ==========================================

const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Check required fields
        if (!email || !password || !role) {
            return res.status(400).json({
                message: 'Email, password, and account type are required.'
            });
        }

        // Validate account type
        if (!['student', 'librarian'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid account type.'
            });
        }

        // Find user by email
        const user = await getUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        // Check password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        // Check selected account type
        if (user.role !== role) {
            return res.status(403).json({
                message: 'This account does not match the selected account type.'
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        return res.status(200).json({
            message: 'Login successful!',
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            message: 'Something went wrong during login.'
        });
    }
};

// Get user profile
const getProfile = async (req, res) => {
    try {
        const user = await getUserById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            message: 'Profile retrieved successfully!',
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                student_id: user.student_id,
                email: user.email,
                gender: user.gender,
                date_of_birth: user.date_of_birth,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error retrieving profile:', error.message);

        return res.status(500).json({
            message: 'Server error while retrieving profile.'
        });
    }
};

// Update user profile
const editProfile = async (req, res) => {
    try {
        const {
            full_name,
            email,
            gender,
            date_of_birth
        } = req.body;

        // Check required fields
        if (!full_name || !email || !gender || !date_of_birth) {
            return res.status(400).json({
                message: 'Please provide your name, email, gender, and date of birth.'
            });
        }

        // Validate gender
        if (!['male', 'female'].includes(gender)) {
            return res.status(400).json({
                message: 'Invalid gender.'
            });
        }

        // Validate email format
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                message: 'Please provide a valid email address.'
            });
        }

        // Check whether another user already uses this email
        const existingUser = await getUserByEmail(email);

        if (existingUser && existingUser.user_id !== req.user.userId) {
            return res.status(409).json({
                message: 'This email is already registered to another account.'
            });
        }

        // Update profile
        await updateUserProfile(req.user.userId, {
            full_name: full_name.trim(),
            email: email.trim(),
            gender,
            date_of_birth
        });

        return res.status(200).json({
            message: 'Profile updated successfully!'
        });

    } catch (error) {
        console.error('Error updating profile:', error.message);

        return res.status(500).json({
            message: 'Server error while updating profile.'
        });
    }
};

// Change password
const changePassword = async (req, res) => {
    try {
        const { current_password, new_password, confirm_password } = req.body;

        // Check required fields
        if (!current_password || !new_password || !confirm_password) {
            return res.status(400).json({
                message: 'Please provide your current password and new password.'
            });
        }

        // Check new password length
        if (new_password.length < 8) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters long.'
            });
        }

        // Check password confirmation
        if (new_password !== confirm_password) {
            return res.status(400).json({
                message: 'New password and confirmation do not match.'
            });
        }

        // Get the logged-in user
        const user = await getUserById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(
            current_password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Current password is incorrect.'
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(new_password, 12);

        // Save the new password
        await updateUserPassword(user.user_id, hashedPassword);

        return res.status(200).json({
            message: 'Password changed successfully!'
        });

    } catch (error) {
        console.error('Error changing password:', error.message);

        return res.status(500).json({
            message: 'Server error while changing password.'
        });
    }
};


// Export functions
module.exports = {
    register,
    login,
    getProfile,
    changePassword,
    editProfile
};