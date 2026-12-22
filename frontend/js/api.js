
// Base URL: use the same server that serves the frontend
const API_BASE_URL = '';

// Get the saved authentication token
function getAuthToken() {
    return localStorage.getItem('library_token');
}

// Save the authentication token
function saveAuthToken(token) {
    localStorage.setItem('library_token', token);
}

// Remove the authentication token
function clearAuthToken() {
    localStorage.removeItem('library_token');
}

// Send requests to the backend
async function apiRequest(endpoint, options = {}) {  
    const headers = { 
        ...options.headers 
    };

    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const token = getAuthToken();

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.');
    }

    return data;
}
