
const loginForm = document.getElementById('login-form');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.querySelector(
        'input[name="role"]:checked'
    ).value;

    const message = document.getElementById('msg');

    try {
        const data = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
                role
            })
        });

        saveAuthToken(data.token);

        localStorage.setItem(
            'library_user',
            JSON.stringify(data.user)
        );

        window.location.href = 'dashboard.html';

    } catch (error) {
        message.textContent = error.message;
        message.className = 'msg bad';
    }
});
