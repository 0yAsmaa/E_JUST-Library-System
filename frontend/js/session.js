
const currentUser = JSON.parse(
    localStorage.getItem('library_user') || 'null'
);

const currentToken = getAuthToken();

const currentPage = location.pathname.split('/').pop();

const publicPages = ['index.html', 'login.html', 'register.html'];

if (!publicPages.includes(currentPage) && (!currentToken || !currentUser)) {
    clearAuthToken();
    localStorage.removeItem('library_user');
    window.location.replace('login.html');
}

// Display the logged-in user's name
document.querySelectorAll('[data-user="name"]').forEach(element => {
    element.textContent = currentUser?.full_name || '';
});

// Show only elements belonging to the logged-in user's role
document.querySelectorAll('[data-role]').forEach(element => {
    const allowedRoles = element.dataset.role.split(' ');

    if (!currentUser || !allowedRoles.includes(currentUser.role)) {
        element.remove();
    }
});

// Log out
document.querySelectorAll('[data-logout]').forEach(element => {
    element.addEventListener('click', event => {
        event.preventDefault();

        clearAuthToken();
        localStorage.removeItem('library_user');

        window.location.href = 'login.html';
    });
});
