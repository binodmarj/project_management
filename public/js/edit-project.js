// Retrieves the edit project form element from the DOM
const form =
    document.getElementById('editProjectForm');

// Retrieves the message feedback element from the DOM
const message =
    document.getElementById('message');

// Retrieves the logout button element from the DOM
const logoutButton =
    document.getElementById('logoutButton');


// Parses the query parameters from the current window's URL
const params =
    new URLSearchParams(window.location.search);

// Extracts the 'id' parameter value from the URL query parameters
const projectId =
    params.get('id');


// ------------------------------------
// Format MySQL date for input type=date
// ------------------------------------

// Helper function to reformat an ISO/MySQL date string into 'YYYY-MM-DD' for HTML date inputs
function formatDateForInput(dateString) {

    // Returns an empty string if the provided dateString is falsy or null
    if (!dateString) {
        return '';
    }

    // Truncates the date string to retrieve only the first 10 characters ('YYYY-MM-DD')
    return dateString.substring(0, 10);
}


// ------------------------------------
// Load existing project
// ------------------------------------

// Asynchronous function to fetch existing project data from the server and populate the form
async function loadProject() {

    // Checks if a project ID parameter was missing from the URL
    if (!projectId) {

        // Displays an error message informing the user that no project ID was supplied
        message.textContent =
            'No project ID was provided.';

        // Exits early from the function
        return;
    }


    try {

        // Sends a GET request to fetch data for the specific project ID
        const response =
            await fetch(`/api/projects/${projectId}`);

        // Parses the JSON payload from the server response
        const project =
            await response.json();


        // Checks if the HTTP response indicates a failure (e.g., 404 or 500 status)
        if (!response.ok) {

            // Displays the server error message or a generic fallback error
            message.textContent =
                project.error || 'Unable to load project.';

            // Exits early from the function
            return;
        }


        // Populates the title input field with fetched project data
        document.getElementById('title').value =
            project.title;

        // Formats and populates the start_date input field
        document.getElementById('start_date').value =
            formatDateForInput(project.start_date);

        // Formats and populates the end_date input field
        document.getElementById('end_date').value =
            formatDateForInput(project.end_date);

        // Populates the short_description textarea with fetched project data
        document
            .getElementById('short_description')
            .value =
            project.short_description;

        // Populates the phase select dropdown with fetched project data
        document.getElementById('phase').value =
            project.phase;


    } catch (error) {

        // Logs any caught exceptions during fetching to the browser console
        console.error('Load project error:', error);

        // Displays a server connection error message to the user
        message.textContent =
            'Unable to connect to the server.';
    }

}


// ------------------------------------
// Update project
// ------------------------------------

// Attaches an asynchronous submit event listener to the edit project form
form.addEventListener('submit', async(event) => {

    // Prevents default form submission behavior (page refresh)
    event.preventDefault();


    // Retrieves and trims the updated title input value
    const title =
        document.getElementById('title')
        .value
        .trim();

    // Retrieves the updated start date input value
    const start_date =
        document.getElementById('start_date')
        .value;

    // Retrieves the updated end date input value
    const end_date =
        document.getElementById('end_date')
        .value;

    // Retrieves and trims the updated short description text
    const short_description =
        document
        .getElementById('short_description')
        .value
        .trim();

    // Retrieves the updated phase selection value
    const phase =
        document.getElementById('phase')
        .value;


    // Client-side validation: checks if any required fields are empty
    if (!title || !start_date || !short_description || !phase) {

        // Displays a validation warning requesting all required inputs
        message.textContent =
            'Please complete all required fields.';

        // Exits early from the event listener function
        return;
    }


    // Validates that the end date is not earlier than the start date if provided
    if (end_date && end_date < start_date) {

        // Displays a validation error if the end date precedes the start date
        message.textContent =
            'End date cannot be before start date.';

        // Exits early from the event listener function
        return;
    }


    try {

        // Sends an HTTP PUT request to update the project on the server
        const response =
            await fetch(`/api/projects/${projectId}`, {

                // Specifies the PUT HTTP method for updates
                method: 'PUT',

                // Sets headers to indicate sending a JSON payload
                headers: {
                    'Content-Type': 'application/json'
                },

                // Serializes updated project values into a JSON string body
                body: JSON.stringify({
                    title,
                    start_date,
                    end_date: end_date || null,
                    short_description,
                    phase
                })

            });


        // Parses the JSON response returned by the server
        const result =
            await response.json();


        // Checks if the user is unauthorized (401 status)
        if (response.status === 401) {

            // Displays a message prompting the user to log in
            message.textContent =
                'Please log in first.';

            // Redirects to the login page after a 1-second delay
            setTimeout(() => {

                window.location.href =
                    '/login.html';

            }, 1000);

            // Exits early from the event listener function
            return;
        }


        // Checks if the HTTP request failed (status outside 200–299)
        if (!response.ok) {

            // Displays the server-provided error message or fallback text
            message.textContent =
                result.error || 'Update failed.';

            // Exits early from the event listener function
            return;
        }


        // Displays a success notification upon updating the project
        message.textContent =
            'Project updated successfully.';


        // Navigates back to the dashboard page after a 1-second delay
        setTimeout(() => {

            window.location.href =
                '/dashboard.html';

        }, 1000);


    } catch (error) {

        // Logs any caught execution or network errors to the console
        console.error('Update project error:', error);

        // Displays a server connection failure message
        message.textContent =
            'Unable to connect to the server.';
    }

});


// ------------------------------------
// Logout
// ------------------------------------

// Attaches a click event listener to the logout button
logoutButton.addEventListener(
    'click',
    async() => {

        try {

            // Sends an asynchronous POST request to the logout endpoint
            const response =
                await fetch('/api/auth/logout', {
                    method: 'POST'
                });


            // Checks if the logout operation succeeded
            if (response.ok) {

                // Redirects the user to the login page
                window.location.href =
                    '/login.html';
            }

        } catch (error) {

            // Logs any logout errors to the browser console
            console.error(
                'Logout error:',
                error
            );
        }
    }
);


// Invokes loadProject on page load to fetch and populate existing data
loadProject();