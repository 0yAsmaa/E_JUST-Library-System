
const requestsBody = document.getElementById('requests-body');
const message = document.getElementById('msg');

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function formatDate(date) {
    if (!date) return '-';

    return new Date(date).toLocaleDateString();
}

// Load all borrowing requests
async function loadRequests() {
    try {
        const data = await apiRequest('/api/borrows');

        requestsBody.innerHTML = data.requests.map(request => {
            let actions = '';

            if (request.status === 'pending') {
                actions = `
                    <button class="btn small"
                        data-action="approve"
                        data-id="${request.borrow_id}">
                        Approve
                    </button>

                    <button class="btn small outline"
                        data-action="reject"
                        data-id="${request.borrow_id}">
                        Reject
                    </button>
                `;
            } else if (['approved', 'overdue'].includes(request.status)) {
                actions = `
                    <button class="btn small"
                        data-action="return"
                        data-id="${request.borrow_id}">
                        Mark returned
                    </button>
                `;
            }

            return `
                <tr>
                    <td>${escapeHTML(request.full_name)}</td>
                    <td>${escapeHTML(request.title)}</td>
                    <td>${formatDate(request.borrow_date)}</td>
                    <td>${formatDate(request.due_date)}</td>
                    <td>${escapeHTML(request.status)}</td>
                    <td>${actions || '-'}</td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="6">No borrowing requests found.</td></tr>';

    } catch (error) {
        requestsBody.innerHTML = `
            <tr><td colspan="6">${escapeHTML(error.message)}</td></tr>
        `;
    }
}

// Handle approve, reject, and return buttons
requestsBody.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    try {
        button.disabled = true;

        if (action === 'approve' || action === 'reject') {
            await apiRequest(`/api/borrows/${id}/review`, {
                method: 'PUT',
                body: JSON.stringify({
                    status: action === 'approve' ? 'approved' : 'rejected'
                })
            });
        }

        if (action === 'return') {
            await apiRequest(`/api/borrows/${id}/return`, {
                method: 'PUT'
            });
        }

        message.textContent =
            action === 'approve' ? 'Request approved successfully!' :
            action === 'reject' ? 'Request rejected successfully!' :
            'Book returned successfully!';

        message.className = 'msg ok';

        await loadRequests();

    } catch (error) {
        message.textContent = error.message;
        message.className = 'msg bad';
        button.disabled = false;
    }
});

// Initial loading
loadRequests();
