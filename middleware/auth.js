// Defines a custom Express middleware function to protect routes requiring authentication
function requireLogin(req, res, next) {

    // Checks if the session does NOT contain a valid userId (i.e., user is not logged in)
    if (!req.session.userId) {

        // Blocks access and returns a 401 Unauthorized status with an error JSON payload
        return res.status(401).json({
            error: 'Login required'
        });

    }

    // Calls next() to pass control to the next middleware or route handler in the chain
    next();
}

// Exports the requireLogin middleware function for use in other route files
module.exports = requireLogin;