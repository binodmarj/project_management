// Retrieves the form element for adding a new project from the DOM
const form = document.getElementById('addProjectForm');
// Retrieves the message feedback element from the DOM
const message = document.getElementById('message');
// Retrieves the logout button element from the DOM
const logoutButton = document.getElementById('logoutButton');


// Attaches an asynchronous submit event listener to the add project form
form.addEventListener('submit', async(event) => {

    // Prevents default form submission behavior (page reload)
    event.preventDefault();

    // Retrieves and trims the project title input value
    const title =
        document.getElementById('title').value.trim();

    // Retrieves the start date input value
    const start_date =
        document.getElementById('start_date').value;

    // Retrieves the end date input value
    const end_date =
        document.getElementById('end_date').value;

    // Retrieves and trims the short description textarea value
    const short_description =
        document
        .getElementById('short_description')
        .value
        .trim();

    // Retrieves the selected project phase dropdown value
    const phase =
        document.getElementById('phase').value;


    // Client-side validation
    // Checks if any required field is missing or empty
    if (!title || !start_date || !short_description || !phase) {

        // Displays a validation warning requesting all required inputs
        message.textContent =
            'Please complete all required fields.';

        // Exits early from the event listener function
        return;
    }


    // Validates that end date is not earlier than the start date if provided
    if (end_date && end_date < start_date) {

        // Displays a validation error if the end date precedes start date
        message.textContent =
            'End date cannot be before start date.';

        // Exits early from the event listener function
        return;
    }


    try {

        // Sends an asynchronous POST request to the server with project details
        const response = await fetch('/api/projects', {

            // Specifies the HTTP POST method
            method: 'POST',

            // Sets headers to send JSON-encoded data
            headers: {
                'Content-Type': 'application/json'
            },

            // Serializes project form data into a JSON string body
            body: JSON.stringify({
                title,
                start_date,
                end_date: end_date || null,
                short_description,
                phase
            })
        });


        // Parses the JSON response returned by the server
        const result = await response.json();


        // Checks if the response status is 401 Unauthorized (user not logged in)
        if (response.status === 401) {

            // Displays an error indicating login is required
            message.textContent =
                'You must log in before adding a project.';

            // Redirects user to the login page after a 1-second delay
            setTimeout(() => {
                window.location.href = '/login.html';
            }, 1000);

            // Exits early from the event listener function
            return;
        }


        // Checks if the HTTP request was unsuccessful (status outside 200–299)
        if (!response.ok) {

            // Displays server error message or a generic failure fallback
            message.textContent =
                result.error || 'Unable to add project.';

            // Exits early from the event listener function
            return;
        }


        // Displays a success confirmation message upon project creation
        message.textContent =
            'Project added successfully.';


        // Resets all input fields in the add project form back to default
        form.reset();


        // Redirects back to the dashboard after a 1-second delay
        setTimeout(() => {

            // Navigates the browser to the dashboard page
            window.location.href =
                '/dashboard.html';

        }, 1000);


    } catch (error) {

        // Logs network errors or unexpected exceptions to the console
        console.error('Add project error:', error);

        // Displays a fallback error message indicating server connectivity issues
        message.textContent =
            'Unable to connect to the server.';
    }

});


// Logout
// Attaches a click event listener to the logout button
logoutButton.addEventListener('click', async() => {

    try {

        // Sends an asynchronous POST request to the server logout endpoint
        const response =
            await fetch('/api/auth/logout', {
                method: 'POST'
            });


        // Checks if the logout request succeeded
        if (response.ok) {

            // Redirects the user to the login page upon successful logout
            window.location.href =
                '/login.html';
        }

    } catch (error) {

        // Logs any caught logout request errors to the browser console
        console.error('Logout error:', error);
    }

});