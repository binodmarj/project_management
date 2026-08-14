// Loads the Express.js framework
const express = require('express');

// Creates a new Express Router instance to group project-related endpoints
const router = express.Router();

// Imports the database connection instance from the connection module
const db = require('../database/connection');

// Imports the requireLogin authentication middleware from the auth middleware file
const requireLogin = require('../middleware/auth');

// Get all projects or search projects
// Defines a GET route at the root path ('/') to fetch all projects or search through them
router.get('/', (req, res) => {

    // Destructures the optional 'search' query parameter from the URL (e.g., ?search=website)
    const { search } = req.query;

    // Initializes the base SQL query to select summary fields from the projects table
    let sql = `
        SELECT
            pid,
            title,
            start_date,
            short_description
        FROM projects
    `;

    // Initializes an array to hold parameter values for parameterized query execution
    const values = [];

    // Search by project title OR start date
    // Checks if the user provided a search term in the query string
    if (search) {

        // Appends a WHERE clause to filter results where the title or start_date matches the search string
        sql += `
            WHERE title LIKE ?
            OR start_date LIKE ?
        `;

        // Pushes the search string wrapped in wildcard characters (%) for partial matching on title
        values.push(`%${search}%`);

        // Pushes the wildcard-wrapped search string again for partial matching on start_date
        values.push(`%${search}%`);
    }

    // Appends an ORDER BY clause so results are ordered chronologically by start date
    sql += `
        ORDER BY start_date
    `;

    // Executes the constructed SQL query safely passing the values array to prevent SQL injection
    db.query(sql, values, (err, results) => {

        // Checks if a database query error occurred
        if (err) {

            // Logs the database error to the server console for debugging
            console.error('Database error:', err);

            // Sends a 500 Internal Server Error response back to the client with a JSON payload
            return res.status(500).json({
                error: 'Database error'
            });
        }

        // Sends the array of retrieved project objects back to the client in JSON format
        res.json(results);
    });
});

// Get projects belonging to the logged-in user
// Defines a protected GET route at '/my-projects' requiring authentication via requireLogin middleware
router.get('/my-projects', requireLogin, (req, res) => {

    // Prepares an SQL query to select project details filtered by the owner's user ID (uid), ordered newest first
    const sql = `
        SELECT
            pid,
            title,
            start_date,
            end_date,
            short_description,
            phase
        FROM projects
        WHERE uid = ?
        ORDER BY start_date DESC
    `;

    // Executes the query safely using the authenticated user's ID stored in the session (req.session.userId)
    db.query(sql, [req.session.userId], (err, results) => {

        // Handles any unexpected database errors during execution
        if (err) {
            // Logs the database error to the server console for debugging
            console.error(err);

            // Returns a 500 Internal Server Error status code with a JSON error response
            return res.status(500).json({
                error: 'Database error'
            });
        }

        // Returns the array of project objects belonging to the user back to the client as JSON
        res.json(results);
    });
});

// Get details of one project
// Defines a GET route with a dynamic path parameter (e.g., GET /api/projects/5)
router.get('/:id', (req, res) => {

    // Extracts the project ID parameter from the URL request parameters
    const projectId = req.params.id;

    // Constructs a SQL query joining the projects table with the users table to get creator email
    const sql = `
        SELECT
            p.pid,
            p.title,
            p.start_date,
            p.end_date,
            p.short_description,
            p.phase,
            u.email
        FROM projects p
        INNER JOIN users u
            ON p.uid = u.uid
        WHERE p.pid = ?
    `;

    // Executes the query using [projectId] as a placeholder parameter for security
    db.query(sql, [projectId], (err, results) => {

        // Checks if an error occurred during query execution
        if (err) {

            // Logs the database error message to the server terminal
            console.error('Database error:', err);

            // Returns a 500 status code with a generic error JSON object
            return res.status(500).json({
                error: 'Database error'
            });
        }

        // Checks if no project matching the specified ID was found
        if (results.length === 0) {

            // Returns a 404 Not Found HTTP status with an error payload
            return res.status(404).json({
                error: 'Project not found'
            });
        }

        // Returns the single matching project object (first item in results array) as JSON
        res.json(results[0]);
    });
});


// Defines a protected POST route at '/' that uses requireLogin middleware before executing the handler
router.post('/', requireLogin, (req, res) => {

    // Destructures the project details sent in the HTTP request body
    const {
        title,
        start_date,
        end_date,
        short_description,
        phase
    } = req.body;

    // Checks if any mandatory project fields are missing or falsy
    if (!title ||
        !start_date ||
        !short_description ||
        !phase
    ) {
        // Returns a 400 Bad Request status code with a JSON error payload if validation fails
        return res.status(400).json({
            error: 'Required fields are missing'
        });
    }

    // Prepares the parameterized SQL query to insert a new row into the projects table
    const sql = `
        INSERT INTO projects
        (
            title,
            start_date,
            end_date,
            short_description,
            phase,
            uid
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    // Constructs the parameter array, extracting the logged-in user's ID directly from the session
    const values = [
        title,
        start_date,
        end_date,
        short_description,
        phase,
        req.session.userId
    ];

    // Executes the SQL insertion query safely using parameter binding to prevent SQL injection
    db.query(sql, values, (err, result) => {

        // Handles any database execution or constraint errors
        if (err) {

            // Logs the error details to the server terminal console
            console.error(err);

            // Returns a 500 Internal Server Error response to the client
            return res.status(500).json({
                error: 'Could not create project'
            });
        }

        // Returns a 201 Created status with a success message and the auto-incremented primary key ID
        res.status(201).json({
            message: 'Project created',
            projectId: result.insertId
        });
    });
});

// UPDATE PROJECT
// Only allows the logged-in user to update their own project

router.put('/:id', requireLogin, (req, res) => {

    const projectId = req.params.id;

    const {
        title,
        start_date,
        end_date,
        short_description,
        phase
    } = req.body;


    // Required field validation
    if (!title || !start_date || !short_description || !phase) {

        return res.status(400).json({
            error: 'Required fields are missing'
        });
    }


    const validPhases = [
        'design',
        'development',
        'testing',
        'deployment',
        'complete'
    ];


    if (!validPhases.includes(phase)) {

        return res.status(400).json({
            error: 'Invalid project phase'
        });
    }


    if (end_date && end_date < start_date) {

        return res.status(400).json({
            error: 'End date cannot be before start date'
        });
    }


    const sql = `
        UPDATE projects

        SET
            title = ?,
            start_date = ?,
            end_date = ?,
            short_description = ?,
            phase = ?

        WHERE pid = ?
        AND uid = ?
    `;


    const values = [
        title,
        start_date,
        end_date || null,
        short_description,
        phase,
        projectId,
        req.session.userId
    ];


    db.query(sql, values, (err, result) => {

        if (err) {

            console.error('Update project error:', err);

            return res.status(500).json({
                error: 'Database error'
            });
        }


        if (result.affectedRows === 0) {

            return res.status(403).json({
                error: 'Project not found or you are not authorised to edit it'
            });
        }


        res.json({
            message: 'Project updated successfully'
        });

    });

});

// Exports the router instance so it can be registered in server.js/app.js
module.exports = router;