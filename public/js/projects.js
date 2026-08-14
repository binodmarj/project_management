// Defines an asynchronous function to fetch and display projects, defaulting 'search' to an empty string
async function loadProjects(search = '') {

    try {
        // Sets the base endpoint URL for fetching project data
        let url = '/api/projects';

        // Add search parameter if the user entered something
        if (search) {
            // Encodes the search term safely for a URL and appends it as a query parameter
            url += `?search=${encodeURIComponent(search)}`;
        }

        // Sends an HTTP GET request to the calculated endpoint and pauses execution until a response returns
        const response = await fetch(url);

        // Checks if the HTTP response status code is NOT in the 200-299 success range
        if (!response.ok) {
            // Throws a new error object to jump execution directly to the catch block
            throw new Error('Failed to load projects');
        }

        // Parses the JSON body of the response into a JavaScript object/array
        const projects = await response.json();

        // Retrieves the main DOM element container where the project cards will be inserted
        const projectList =
            document.getElementById('projectList');

        // Clear previous results
        projectList.innerHTML = '';

        // No projects found
        if (projects.length === 0) {

            // Creates a new <p> paragraph element to hold the empty state message
            const message =
                document.createElement('p');

            // Sets the message text safely as plain text
            message.textContent =
                'No projects found.';

            // Appends the empty state message paragraph to the project list DOM container
            projectList.appendChild(message);

            // Returns early to exit the function so card generation does not run
            return;
        }

        // Display each project
        projects.forEach(project => {

            // Creates a new <article> wrapper element for an individual project card
            const article =
                document.createElement('article');

            // Creates an <h2> heading element for the project title
            const title =
                document.createElement('h2');

            // Assigns the project title string to the heading element as text
            title.textContent =
                project.title;

            // Creates a <p> paragraph element for the project start date
            const date =
                document.createElement('p');

            // Formats and assigns the start date text string
            date.textContent =
                `Start date: ${project.start_date}`;

            // Creates a <p> paragraph element for the short description
            const description =
                document.createElement('p');

            // Assigns the short description content to the paragraph element
            description.textContent =
                project.short_description;

            // Creates an <a> anchor link element
            const link =
                document.createElement('a');

            // Sets the hyperlink destination to project.html with the project ID appended as a URL parameter
            link.href =
                `project.html?id=${project.pid}`;

            // Sets the visible text inside the link tag
            link.textContent =
                'View Details';

            // Appends the title element to the project article container
            article.appendChild(title);
            // Appends the date element to the project article container
            article.appendChild(date);
            // Appends the description element to the project article container
            article.appendChild(description);
            // Appends the link element to the project article container
            article.appendChild(link);

            // Appends the fully assembled project article into the main project list container on the page
            projectList.appendChild(article);
        });

    } catch (error) {

        // Logs the error details to the browser terminal for debugging
        console.error('Error:', error);

        // Selects the project list DOM container element
        const projectList =
            document.getElementById('projectList');

        // Overwrites the container's content with an error message to inform the user
        projectList.textContent =
            'Unable to load projects.';
    }
}


// Handle search form
document
// Selects the form element with id="searchForm" from the DOM
    .getElementById('searchForm')
    // Listens for the form's 'submit' event (e.g., when the user clicks submit or presses Enter)
    .addEventListener('submit', function(event) {

        // Prevents the browser's default form submission action, avoiding a page refresh
        event.preventDefault();

        // Gets the user's input string from the search field and removes whitespace from both ends
        const search =
            document
            .getElementById('searchInput')
            .value
            .trim();

        // Calls loadProjects passing the cleaned search term to filter results
        loadProjects(search);
    });


// Handle clear button
document
// Selects the button element with id="clearSearch" from the DOM
    .getElementById('clearSearch')
    // Listens for a 'click' event on the clear button
    .addEventListener('click', function() {

        // Resets the search input field to an empty string
        document
            .getElementById('searchInput')
            .value = '';

        // Calls loadProjects without arguments to reload the full, unfiltered list of projects
        loadProjects();
    });


// Load all projects when page opens
loadProjects();