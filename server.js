// Loads environment variables from a .env file into process.env at server startup
require('dotenv').config();

// Imports the Express.js framework module
const express = require('express');
// Imports the express-session middleware module for session management
const session = require('express-session');

// Initializes the Express application instance
const app = express();

// Sets the port number from environment variables or defaults to 3000
const PORT = process.env.PORT || 3000;


// Body parsing
// Middleware that parses incoming HTTP requests with JSON payloads into req.body
app.use(express.json());

// Middleware that parses incoming requests with URL-encoded payloads (form submissions) into req.body
app.use(express.urlencoded({
    // Allows parsing of rich, nested objects and arrays using the 'qs' library
    extended: true
}));


// SESSION
// Configures and applies the express-session middleware
app.use(session({

    // Uses a secret string from environment variables to sign the session ID cookie
    secret: process.env.SESSION_SECRET,

    // Prevents forces-resaving unmodified sessions back to the session store
    resave: false,

    // Prevents uninitialized (new but un-modified) sessions from being stored
    saveUninitialized: false,

    // Defines configuration settings for the session cookie
    cookie: {
        // Prevents client-side JavaScript from reading the cookie to mitigate XSS attacks
        httpOnly: true,

        // Restricts cross-site request behavior to help protect against CSRF attacks
        sameSite: 'lax',

        // Set to false for HTTP; should be switched to true in production over HTTPS
        secure: false
    }

}));


// Static files
// Serves static assets (HTML, CSS, client JS, images) from the 'public' directory
app.use(express.static('public'));


// Routes
// Imports authentication-related routes (login, register, logout)
const authRoutes =
    require('./routes/authRoutes');

// Imports project-related routes (CRUD operations, search)
const projectRoutes =
    require('./routes/projectRoutes');


// Mounts authentication endpoints under the base URL '/api/auth'
app.use('/api/auth', authRoutes);

// Mounts project management endpoints under the base URL '/api/projects'
app.use('/api/projects', projectRoutes);


// Start server
// Starts listening for incoming client requests on the defined port
app.listen(PORT, () => {

    // Logs a message to the terminal confirming the server is active and accessible
    console.log(
        `Server running at http://localhost:${PORT}`
    );

});