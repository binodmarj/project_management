// Loads the Express web application framework
const express = require('express');

// Loads the bcrypt hashing library for securely handling passwords
const bcrypt = require('bcrypt');

// Creates a new Express Router instance to handle related auth endpoints
const router = express.Router();

// Imports the database connection instance from the database directory
const db = require('../database/connection');


// REGISTER
// Defines a POST route for registering new users
router.post('/register', async(req, res) => {

    const {
        username,
        email,
        password
    } = req.body;

    console.log('Register request received');
    console.log('Username:', username);
    console.log('Email:', email);
    console.log('Database:', process.env.DB_NAME);

    if (!username || !email || !password) {

        return res.status(400).json({
            error: 'All fields are required'
        });
    }

    try {

        const hashedPassword =
            await bcrypt.hash(password, 12);

        const sql = `
            INSERT INTO users
            (username, password, email)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql, [username, hashedPassword, email],
            (err, result) => {

                if (err) {

                    console.error(
                        'Registration database error:',
                        err
                    );

                    return res.status(400).json({
                        error: 'Registration failed'
                    });
                }

                console.log(
                    'User inserted with ID:',
                    result.insertId
                );

                res.status(201).json({
                    message: 'Registration successful'
                });
            }
        );

    } catch (error) {

        console.error(
            'Registration server error:',
            error
        );

        res.status(500).json({
            error: 'Server error'
        });
    }
});


// LOGIN
// Defines a POST route for user login and session initialization
router.post('/login', (req, res) => {

    // Destructures username and password from the HTTP request body
    const {
        username,
        password
    } = req.body;

    // Checks if either username or password input is missing
    if (!username || !password) {

        // Returns a 400 Bad Request status code if required fields are absent
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }

    // Prepares the SQL query to fetch user details matching the provided username
    const sql = `
        SELECT
            uid,
            username,
            password,
            email
        FROM users
        WHERE username = ?
    `;

    // Executes the query safely using [username] as a parameter to prevent SQL injection
    db.query(sql, [username], async(err, results) => {

        // Checks for database execution errors
        if (err) {

            // Logs the database error to the console
            console.error(err);

            // Returns a 500 Internal Server Error response to the client
            return res.status(500).json({
                error: 'Database error'
            });
        }

        // Checks if no user matched the requested username
        if (results.length === 0) {

            // Returns a 401 Unauthorized status with a generic error message
            return res.status(401).json({
                error: 'Invalid username or password'
            });
        }

        // Extracts the matched user record (first item in results array)
        const user = results[0];

        try {

            // Asynchronously checks if the plain-text password matches the stored bcrypt hash
            const passwordCorrect =
                await bcrypt.compare(
                    password,
                    user.password
                );

            // Checks if password comparison failed
            if (!passwordCorrect) {

                // Returns a 401 Unauthorized status with a generic error message
                return res.status(401).json({
                    error: 'Invalid username or password'
                });
            }

            // Store user information in session
            // Saves the user's ID into the active session object
            req.session.userId = user.uid;
            // Saves the user's username into the active session object
            req.session.username = user.username;

            // Returns a 200 OK success response containing a success message and username
            res.json({
                message: 'Login successful',
                username: user.username
            });

        } catch (error) {

            // Logs password verification or server runtime errors to the console
            console.error(error);

            // Returns a 500 Internal Server Error response to the client
            res.status(500).json({
                error: 'Login error'
            });
        }
    });
});


// LOGOUT
// Defines a POST route for logging out users by destroying their session
router.post('/logout', (req, res) => {

    // Destroys the current user session in the backend session store
    req.session.destroy((err) => {

        // Checks if an error occurred while destroying the session
        if (err) {

            // Logs the session destruction error to the server console
            console.error(err);

            // Returns a 500 Internal Server Error response
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        // Returns a success message to the client after clearing the session
        res.json({
            message: 'Logged out successfully'
        });
    });
});


// Exports the router object so it can be imported into the main application file (e.g., app.js)
module.exports = router;