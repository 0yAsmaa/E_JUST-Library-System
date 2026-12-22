
const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        // Check if the user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: 'Please log in first.'
            });
        }

        // Check if the user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You are not authorized to access this resource.'
            });
        }

        next();
    };
};

module.exports = authorizeRoles;
