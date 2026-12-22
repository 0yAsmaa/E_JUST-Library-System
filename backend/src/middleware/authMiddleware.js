
const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {

    // Get the authorization header
    const authHeader = req.headers.authorization;

    // Extract the token
    const token = authHeader && authHeader.split(' ')[1];

    // Check if a token was provided
    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please log in.'
        });
    }

    try {
        // Verify the token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Store the user's information in the request
        req.user = decoded;

        // Continue to the next function
        next();

    } catch (error) {
        return res.status(403).json({
            message: 'Invalid or expired token.'
        });
    }
};

module.exports = authenticateToken;
