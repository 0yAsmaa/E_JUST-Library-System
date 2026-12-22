
const grid = document.getElementById('book-grid');
const searchInput = document.getElementById('q');
const categorySelect = document.getElementById('cat');
const bookForm = document.getElementById('book-form');
const bookMessage = document.getElementById('book-msg');

let books = [];
let editingBookId = null;

// Create a cancel button for editing
let cancelButton = null;

if (bookForm) {
    cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'btn outline';
    cancelButton.textContent = 'Cancel edit';
    cancelButton.hidden = true;

    bookForm.querySelector('button[type="submit"]').after(cancelButton);
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function renderBooks() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;

    const filteredBooks = books.filter(book => {
        const matchesSearch =
            `${book.title} ${book.author}`.toLowerCase().includes(search);

        const matchesCategory =
            category === 'All categories' || book.category === category;

        return matchesSearch && matchesCategory;
    });

    grid.innerHTML = filteredBooks.map(book => {
        const available = book.available_quantity > 0;

        const librarianControls = currentUser?.role === 'librarian' ? `
            <button class="btn small" data-edit="${book.book_id}">
                Edit
            </button>
            <button class="btn small outline" data-delete="${book.book_id}">
                Delete
            </button>
        ` : '';

        return `
            <article class="card book">
                <div class="cover c1 ${available ? '' : 'off'}">
                    <b>${escapeHTML(book.title)}</b>
                    <small>${escapeHTML(book.author)}</small>
                </div>

                <h3>${escapeHTML(book.title)}</h3>
                <p class="muted">${escapeHTML(book.category)}</p>

                <span class="badge ${available ? 'ok' : 'bad'}">
                    ${available ? 'Available' : 'Unavailable'}
                </span>

                <p class="muted">
                    Available copies: ${book.available_quantity}
                </p>

                <div class="btn-row">
                    <button class="btn small outline"
                        data-details="${book.book_id}">
                        Details
                    </button>
                    ${librarianControls}
                </div>
            </article>
        `;
    }).join('') || '<p class="muted">No books match your search.</p>';
}

async function loadBooks() {
    try {
        const previousCategory = categorySelect.value;
        const data = await apiRequest('/api/books');

        books = data.books;

        const categories = [
            'All categories',
            ...new Set(books.map(book => book.category))
        ];

        categorySelect.innerHTML = categories.map(category =>
            `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`
        ).join('');

        categorySelect.value = categories.includes(previousCategory)
            ? previousCategory
            : 'All categories';

        renderBooks();

    } catch (error) {
        grid.innerHTML =
            `<p class="msg bad">${escapeHTML(error.message)}</p>`;
    }
}

// Search and category filtering
searchInput.addEventListener('input', renderBooks);
categorySelect.addEventListener('change', renderBooks);

if (bookForm) {

// Add or update a book
bookForm.addEventListener('submit', async event => {
    event.preventDefault();

    const bookData = {
        title: document.getElementById('book-title').value.trim(),
        author: document.getElementById('book-author').value.trim(),
        isbn: document.getElementById('book-isbn').value.trim(),
        category: document.getElementById('book-category').value.trim(),
        quantity: Number(document.getElementById('book-quantity').value),
        reorder_level: Number(document.getElementById('book-reorder').value)
    };

    try {
        const endpoint = editingBookId
            ? `/api/books/${editingBookId}`
            : '/api/books';

        const method = editingBookId ? 'PUT' : 'POST';

        const data = await apiRequest(endpoint, {
            method,
            body: JSON.stringify(bookData)
        });

        bookMessage.textContent = data.message;
        bookMessage.className = 'msg ok';

        resetBookForm();
        await loadBooks();

    } catch (error) {
        bookMessage.textContent = error.message;
        bookMessage.className = 'msg bad';
    }
});
}

// Edit and delete book buttons
grid.addEventListener('click', async event => {
    const detailsButton = event.target.closest('[data-details]');
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');

    if (detailsButton) {
        const book = books.find(
            item => item.book_id == detailsButton.dataset.details
        );

        if (!book) return;

        document.getElementById('dlg-body').innerHTML = `
            <h2>${escapeHTML(book.title)}</h2>
            <p>${escapeHTML(book.author)}</p>
            <p>Category: ${escapeHTML(book.category)}</p>
            <p>ISBN: ${escapeHTML(book.isbn)}</p>
            <p>Total copies: ${book.quantity}</p>
            <p>Available copies: ${book.available_quantity}</p>
        `;

        document.getElementById('book-dialog').showModal();
    }

    if (editButton) {
        const book = books.find(
            item => item.book_id == editButton.dataset.edit
        );

        if (!book) return;

        editingBookId = book.book_id;

        document.getElementById('book-title').value = book.title;
        document.getElementById('book-author').value = book.author;
        document.getElementById('book-isbn').value = book.isbn;
        document.getElementById('book-category').value = book.category;
        document.getElementById('book-quantity').value = book.quantity;
        document.getElementById('book-reorder').value = book.reorder_level;

        bookForm.querySelector('button[type="submit"]').textContent =
            'Save changes';

        cancelButton.hidden = false;
        bookMessage.textContent = '';

        bookForm.scrollIntoView({ behavior: 'smooth' });
    }

    if (deleteButton) {
        const id = deleteButton.dataset.delete;

        if (!confirm('Are you sure you want to delete this book?')) return;

        try {
            const data = await apiRequest(`/api/books/${id}`, {
                method: 'DELETE'
            });

            bookMessage.textContent = data.message;
            bookMessage.className = 'msg ok';

            await loadBooks();

        } catch (error) {
            bookMessage.textContent = error.message;
            bookMessage.className = 'msg bad';
        }
    }
});

// Cancel editing
function resetBookForm() {
    editingBookId = null;
    bookForm.reset();

    document.getElementById('book-reorder').value = 2;

    bookForm.querySelector('button[type="submit"]').textContent =
        'Add book';

    cancelButton.hidden = true;
}

cancelButton?.addEventListener('click', () => {
    resetBookForm();
    bookMessage.textContent = '';
});

loadBooks();
