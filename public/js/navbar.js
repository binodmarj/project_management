// Retrieves the menu toggle button element from the DOM
const navToggle =
    document.getElementById('navToggle');

// Retrieves the navigation links container element from the DOM
const navLinks =
    document.getElementById('navLinks');


// Checks if both the toggle button and navigation container exist on the page
if (navToggle && navLinks) {

    // Attaches a click event listener to the navigation toggle button
    navToggle.addEventListener('click', () => {

        // Open or close the navigation
        // Toggles the 'active' CSS class on the navigation links list to show or hide it
        navLinks.classList.toggle('active');

        // Check whether menu is currently open
        // Evaluates whether the 'active' class is now present on the menu container
        const isOpen =
            navLinks.classList.contains('active');

        // Accessibility information
        // Updates the 'aria-expanded' attribute on the button to reflect the open/closed state for screen readers
        navToggle.setAttribute(
            'aria-expanded',
            isOpen
        );

    });

}