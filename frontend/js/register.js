
const registerForm = document.getElementById('register-form');

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const message = document.getElementById('msg');

    const genderValue = document.getElementById('gender').value.toLowerCase();

    const registrationData = {
        full_name: document.getElementById('name').value.trim(),
        student_id: document.getElementById('uid').value.trim(),
        national_id: document.getElementById('nid').value.trim(),
        gender: genderValue,
        date_of_birth: document.getElementById('dob').value,
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('pw').value,
        confirm_password: document.getElementById('pw2').value
    };

    try {
        const data = await apiRequest('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(registrationData)
        });

        message.textContent = data.message || 'Account created successfully!';
        message.className = 'msg ok';

        registerForm.reset();

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1200);

    } catch (error) {
        message.textContent = error.message;
        message.className = 'msg bad';
    }
});
