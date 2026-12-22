
const bookSelect = document.getElementById('book');
const borrowForm = document.getElementById('borrow-form');
const message = document.getElementById('msg');
const requestsBody = document.getElementById('my-body');

// Load available books into the dropdown
async function loadAvailableBooks() {
    try {
        const data = await apiRequest('/api/books/available');

        bookSelect.innerHTML = '<option value="">Select a book</option>';

        data.books.forEach(book => {
            const option = document.createElement('option');
            option.value = book.book_id;
            option.textContent = `${book.title} by ${book.author}`;
            bookSelect.appendChild(option);
        });

    } catch (error) {
        bookSelect.innerHTML = '<option value="">Could not load books</option>';
        message.textContent = error.message;
        message.className = 'msg bad';
    }
}

// Display the student's borrowing requests
async function loadMyRequests() {
    try {
        const data = await apiRequest('/api/borrows/my-requests');

        requestsBody.innerHTML = data.requests.map(request => `
            <tr>
                <td>${escapeHTML(request.title)}</td>
                <td>${formatDate(request.borrow_date)}</td>
                <td>${formatDate(request.due_date)}</td>
                <td>${escapeHTML(request.status)}</td>
            </tr>
        `).join('') || '<tr><td colspan="4">No borrowing requests yet.</td></tr>';

    } catch (error) {
        requestsBody.innerHTML = `
            <tr><td colspan="4">${escapeHTML(error.message)}</td></tr>
        `;
    }
}

// Format dates for display
function formatDate(date) {
    if (!date) return '-';

    return new Date(date).toLocaleDateString();
}

// Escape text before displaying database values
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

// Submit a borrowing request
borrowForm.addEventListener('submit', async event => {
    event.preventDefault();

    message.textContent = '';

    const book_id = bookSelect.value;
    const borrow_date = document.getElementById('from').value;
    const due_date = document.getElementById('to').value;

    try {
        const data = await apiRequest('/api/borrows', {
            method: 'POST',
            body: JSON.stringify({
                book_id: Number(book_id),
                borrow_date,
                due_date
            })
        });

        message.textContent = data.message;
        message.className = 'msg ok';

        borrowForm.reset();

        await loadMyRequests();
        await loadAvailableBooks();

    } catch (error) {
        message.textContent = error.message;
        message.className = 'msg bad';
    }
});

// Initial loading
loadAvailableBooks();
loadMyRequests();
