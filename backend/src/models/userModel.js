const db = require('../config/database');

// Find a user using their email address
const getUserByEmail = async (email) => {
    const [rows] = await db.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
    );

    return rows[0];
};

// Create a new user account
const createUser = async (user) => {
    const {
        full_name,
        student_id,
        national_id,
        gender,
        date_of_birth,
        email,
        password,
        role
    } = user;

    const [result] = await db.query(
        `INSERT INTO users
        (full_name, student_id, national_id, gender,
         date_of_birth, email, password, role)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            full_name,
            student_id,
            national_id,
            gender,
            date_of_birth,
            email,
            password,
            role
        ]
    );

    return result.insertId;
};

// Find a user using their database ID
const getUserById = async (id) => {
    const [rows] = await db.query(
        'SELECT * FROM users WHERE user_id = ?',
        [id]
    );

    return rows[0];
};

// Update user password
const updateUserPassword = async (userId, hashedPassword) => {
    const [result] = await db.query(
        `UPDATE users
         SET password = ?
         WHERE user_id = ?`,
        [hashedPassword, userId]
    );

    return result.affectedRows;
};

// Update user profile
const updateUserProfile = async (userId, user) => {
    const {
        full_name,
        email,
        gender,
        date_of_birth
    } = user;

    const [result] = await db.query(
        `UPDATE users
         SET full_name = ?,
             email = ?,
             gender = ?,
             date_of_birth = ?
         WHERE user_id = ?`,
        [full_name, email, gender, date_of_birth, userId]
    );

    return result.affectedRows;
};

module.exports = {
    getUserByEmail,
    createUser,
    getUserById,
    updateUserPassword,
    updateUserProfile
};
