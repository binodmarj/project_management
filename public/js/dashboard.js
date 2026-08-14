// Defines an asynchronous function to fetch and display projects belonging to the logged-in user
async function loadMyProjects() {

    try {

        // Sends an HTTP GET request to the protected user-projects API endpoint
        const response = await fetch(
            '/api/projects/my-projects'
        );

        // Parses the JSON response body into a JavaScript object/array
        const projects = await response.json();

        // Gets the DOM container element where project cards will be inserted
        const projectList =
            document.getElementById('projectList');

        // Gets the DOM element used to display status or error messages
        const message =
            document.getElementById('message');


        // User is not logged in
        // Checks if the response status is 401 Unauthorized
        if (response.status === 401) {

            // Displays a message telling the user to log in
            message.textContent =
                'Please log in to view your projects.';

            // Waits 1.5 seconds before redirecting to allow the user to read the message
            setTimeout(() => {

                // Redirects the browser to the login page
                window.location.href = 'login.html';

            }, 1500);

            // Exits the function early so no further rendering occurs
            return;
        }


        // Server error
        // Checks if the HTTP response status indicates a failure (non-2xx status code)
        if (!response.ok) {

            // Displays the specific backend error message or a fallback string
            message.textContent =
                projects.error || 'Unable to load projects.';

            // Exits the function early on error
            return;
        }


        // Clear existing content
        // Empties the container to clear out any previous list items or placeholders
        projectList.innerHTML = '';


        // No projects
        // Checks if the user has created 0 projects
        if (projects.length === 0) {

            // Displays an empty state message inside the container
            projectList.textContent =
                'You have not created any projects yet.';

            // Exits the function early since there are no items to render
            return;
        }


        // Display projects
        // Loops through each project object returned from the API
        projects.forEach(project => {

            // Creates an <article> element to act as a card container for the project
            const article =
                document.createElement('article');

            // Assigns the CSS class 'project-card' to the article element for styling
            article.className = 'project-card';


            // Creates an <h2> heading element for the project title
            const title =
                document.createElement('h2');

            // Sets the project title as plain text to prevent XSS injection
            title.textContent =
                project.title;


            // Creates a <p> paragraph element for the start date
            const startDate =
                document.createElement('p');

            // Formats and sets the start date text
            startDate.textContent =
                `Start date: ${project.start_date}`;


            // Creates a <p> paragraph element for the end date
            const endDate =
                document.createElement('p');

            // Sets the end date text, falling back to 'Not set' if end_date is null/undefined
            endDate.textContent =
                `End date: ${project.end_date || 'Not set'}`;


            // Creates a <p> paragraph element for the current project phase
            const phase =
                document.createElement('p');

            // Sets the formatted phase text string
            phase.textContent =
                `Phase: ${project.phase}`;


            // Creates a <p> paragraph element for the short description
            const description =
                document.createElement('p');

            // Sets the short description text
            description.textContent =
                project.short_description;


            // Edit button
            // Creates an <a> anchor element to serve as an edit button
            const editButton =
                document.createElement('a');

            // Sets the edit URL with the project's unique ID passed as a URL query parameter
            editButton.href =
                `edit-project.html?id=${project.pid}`;

            // Sets the link's display text
            editButton.textContent =
                'Edit Project';

            // Assigns the CSS class 'button' to style the anchor link as a button
            editButton.className =
                'button';


            // Appends the title heading to the article container
            article.appendChild(title);

            // Appends the start date paragraph to the article container
            article.appendChild(startDate);

            // Appends the end date paragraph to the article container
            article.appendChild(endDate);

            // Appends the phase paragraph to the article container
            article.appendChild(phase);

            // Appends the description paragraph to the article container
            article.appendChild(description);

            // Appends the edit button link to the article container
            article.appendChild(editButton);


            // Appends the completed project article card to the main DOM container
            projectList.appendChild(article);

        });

    } catch (error) {

        // Logs any caught execution or network errors to the browser console
        console.error(error);

        // Updates the message element to notify the user of a connection problem
        document.getElementById('message').textContent =
            'Unable to connect to the server.';
    }
}


// Logout
// Selects the element with id="logoutButton" from the DOM
document
    .getElementById('logoutButton')
    // Listens for a click event on the logout button
    .addEventListener('click', async() => {

        try {

            // Sends a POST request to the server's logout API endpoint
            const response =
                await fetch('/api/auth/logout', {
                    method: 'POST'
                });


            // Checks if the logout request was successful
            if (response.ok) {

                // Redirects the user to the login page after logging out
                window.location.href =
                    'login.html';

            }

        } catch (error) {

            // Logs any logout network errors to the browser console
            console.error(error);

        }

    });


// Invokes the function to load and render the user's projects when the script loads
loadMyProjects();