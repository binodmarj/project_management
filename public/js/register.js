// Retrieves the form element with id="registerForm" from the DOM
const registerForm = document.getElementById('registerForm');
// Retrieves the message container element with id="message" from the DOM
const message = document.getElementById('message');

// Attaches an asynchronous submit event listener to the registration form
registerForm.addEventListener('submit', async(event) => {

    // Stop the form from refreshing the page
    // Prevents the browser's default form submission behavior (page reload)
    event.preventDefault();

    // Get values from the form
    // Gets the value from the username input field and removes leading/trailing whitespace
    const username = document
        .getElementById('username')
        .value
        .trim();

    // Gets the value from the email input field and removes leading/trailing whitespace
    const email = document
        .getElementById('email')
        .value
        .trim();

    // Gets the exact password string entered into the password input field
    const password = document
        .getElementById('password')
        .value;

    // Gets the exact string entered into the confirm password input field
    const confirmPassword = document
        .getElementById('confirmPassword')
        .value;


    // ----------------------------
    // Client-side validation
    // ----------------------------

    // Checks if any of the required form fields are empty or falsy
    if (!username || !email || !password || !confirmPassword) {

        // Displays a validation error message asking the user to fill out all fields
        message.textContent = 'Please complete all fields.';
        // Exits early to prevent sending an incomplete HTTP request
        return;
    }


    // Checks if the entered username is shorter than 3 characters
    if (username.length < 3) {

        // Displays a validation error specifying the minimum username length
        message.textContent =
            'Username must be at least 3 characters.';

        // Exits early from the event listener function
        return;
    }


    // Checks if the entered password is shorter than 8 characters
    if (password.length < 8) {

        // Displays a validation error specifying the minimum password length
        message.textContent =
            'Password must be at least 8 characters.';

        // Exits early from the event listener function
        return;
    }


    // Checks if the password and confirmPassword values do not match
    if (password !== confirmPassword) {

        // Displays a validation error indicating password mismatch
        message.textContent =
            'Passwords do not match.';

        // Exits early from the event listener function
        return;
    }


    try {

        // Send registration information to Node.js
        // Sends an HTTP POST request containing registration data to the server
        const response = await fetch('/api/auth/register', {

            // Specifies the POST HTTP method
            method: 'POST',

            // Sets headers to indicate that the request body contains JSON data
            headers: {
                'Content-Type': 'application/json'
            },

            // Serializes the registration credentials into a JSON string
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });


        // Parses the incoming JSON payload from the HTTP response
        const result = await response.json();


        // Registration failed
        // Checks if the server returned an error status code (outside 200–299)
        if (!response.ok) {

            // Displays the server-provided error message or a default fallback
            message.textContent =
                result.error || 'Registration failed.';

            // Exits early so the redirect logic does not run
            return;
        }


        // Registration successful
        // Displays a success message notifying the user of upcoming redirection
        message.textContent =
            'Registration successful! Redirecting to login...';


        // Clear the form
        // Resets all input fields within the registration form back to their empty defaults
        registerForm.reset();


        // Redirect to login page
        // Delays redirection for 1.5 seconds to allow the user to read the success message
        setTimeout(() => {

            // Redirects the browser location to the login page
            window.location.href = 'login.html';

        }, 1500);


    } catch (error) {

        // Logs any caught network or execution errors to the browser console
        console.error('Registration error:', error);

        // Updates the UI message to inform the user of connection issues
        message.textContent =
            'Unable to connect to the server.';
    }

});