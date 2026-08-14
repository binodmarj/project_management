// Get the login form and message area
// Retrieves the form element with id="loginForm" from the DOM
const loginForm = document.getElementById('loginForm');
// Retrieves the message container element with id="message" from the DOM
const message = document.getElementById('message');


// Listen for the login form submission
// Attaches an asynchronous submit event listener to the login form
loginForm.addEventListener('submit', async(event) => {

    // Prevent the page from refreshing
    // Prevents the browser's default form submission behavior (page reload)
    event.preventDefault();


    // Get username and password from the form
    // Gets the value from the username input field and removes leading/trailing whitespace
    const username = document
        .getElementById('username')
        .value
        .trim();

    // Gets the exact password string entered into the password input field
    const password = document
        .getElementById('password')
        .value;


    // Basic client-side validation
    // Checks if either the username or password field is empty
    if (!username || !password) {
        // Displays a warning message requesting input in both fields
        message.textContent =
            'Please enter your username and password.';
        // Exits early to prevent sending an incomplete request to the server
        return;
    }


    try {

        // Send login information to Node.js
        // Sends an asynchronous HTTP POST request to the backend login endpoint
        const response = await fetch('/api/auth/login', {

            // Specifies HTTP POST as the request method
            method: 'POST',

            // Sets the headers to inform the server that the payload is JSON
            headers: {
                'Content-Type': 'application/json'
            },

            // Serializes the credentials object into a JSON string for the request body
            body: JSON.stringify({
                username: username,
                password: password
            })

        });


        // Convert server response from JSON
        // Parses the incoming JSON payload from the HTTP response
        const result = await response.json();


        // Check if login failed
        // Checks if the response status is outside the 200–299 success range (e.g., 401 Unauthorized)
        if (!response.ok) {

            // Displays the error message returned from the server, or a default fallback
            message.textContent =
                result.error || 'Login failed.';

            // Exits early so the redirect logic does not execute
            return;
        }


        // Login successful
        // Displays a success confirmation message to the user
        message.textContent =
            'Login successful! Redirecting...';


        // Redirect to dashboard
        // Delays redirect by 500ms to allow the user to see the success message
        setTimeout(() => {

            // Navigates the browser to the user dashboard page
            window.location.href = 'dashboard.html';

        }, 500);


    } catch (error) {

        // Logs any caught network or execution errors to the browser console
        console.error('Login error:', error);

        // Updates the message UI to inform the user of connection issues
        message.textContent =
            'Unable to connect to the server.';
    }

});