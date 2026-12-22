
const postsContainer = document.getElementById('posts');
const postForm = document.getElementById('post-form');
const message = document.getElementById('msg');

let posts = [];
let editingPostId = null;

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
    if (!date) return '';
    return new Date(date).toLocaleDateString();
}

async function loadPosts() {
    try {
        const data = await apiRequest('/api/posts');
        posts = data.posts;

        postsContainer.innerHTML = posts.map(post => `
            <article class="card" style="margin-bottom:1rem">
                <h3>${escapeHTML(post.title)}</h3>
                <p class="muted">
                    ${escapeHTML(post.post_type)}
                    ${post.event_date ? ` | ${formatDate(post.event_date)}` : ''}
                </p>
                <p>${escapeHTML(post.content)}</p>
                <small class="muted">Published: ${formatDate(post.created_at)}</small>

                ${currentUser?.role === 'librarian' ? `
                    <div class="btn-row" style="margin-top:1rem">
                        <button class="btn small" data-edit="${post.post_id}">Edit</button>
                        <button class="btn small outline" data-delete="${post.post_id}">Delete</button>
                    </div>
                ` : ''}
            </article>
        `).join('') || '<p class="muted">No announcements or events yet.</p>';

    } catch (error) {
        postsContainer.textContent = error.message;
    }
}

postForm?.addEventListener('submit', async event => {
    event.preventDefault();

    const postData = {
        title: document.getElementById('ptitle').value.trim(),
        post_type: document.getElementById('ptype').value,
        content: document.getElementById('pdesc').value.trim(),
        event_date: document.getElementById('pdate').value || null
    };

    try {
        const endpoint = editingPostId
            ? `/api/posts/${editingPostId}`
            : '/api/posts';

        const method = editingPostId ? 'PUT' : 'POST';

        const data = await apiRequest(endpoint, {
            method,
            body: JSON.stringify(postData)
        });

        message.textContent = data.message;
        message.className = 'msg ok';

        postForm.reset();
        editingPostId = null;
        document.getElementById('post-save').textContent = 'Publish post';
        document.getElementById('post-cancel').hidden = true;

        await loadPosts();

    } catch (error) {
        message.textContent = error.message;
        message.className = 'msg bad';
    }
});

postsContainer.addEventListener('click', async event => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');

    if (editButton) {
        const post = posts.find(item => item.post_id == editButton.dataset.edit);
        if (!post) return;

        editingPostId = post.post_id;

        document.getElementById('ptitle').value = post.title;
        document.getElementById('ptype').value = post.post_type;
        document.getElementById('pdesc').value = post.content;
        document.getElementById('pdate').value =
            post.event_date ? post.event_date.substring(0, 10) : '';

        document.getElementById('post-save').textContent = 'Save changes';
        document.getElementById('post-cancel').hidden = false;

        postForm.scrollIntoView({ behavior: 'smooth' });
    }

    if (deleteButton) {
        const id = deleteButton.dataset.delete;

        if (!confirm('Are you sure you want to delete this post?')) return;

        try {
            const data = await apiRequest(`/api/posts/${id}`, {
                method: 'DELETE'
            });

            message.textContent = data.message;
            message.className = 'msg ok';

            await loadPosts();

        } catch (error) {
            message.textContent = error.message;
            message.className = 'msg bad';
        }
    }
});

document.getElementById('post-cancel')?.addEventListener('click', () => {
    editingPostId = null;
    postForm.reset();

    document.getElementById('post-save').textContent = 'Publish post';
    document.getElementById('post-cancel').hidden = true;

    message.textContent = '';
});

loadPosts();
