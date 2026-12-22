
const profileForm = document.getElementById('profile-form');
const passwordForm = document.getElementById('pw-form');

const profileMessage = document.getElementById('profile-msg');
const passwordMessage = document.getElementById('msg');

// Display dates correctly in date inputs
function formatDateForInput(date) {
    if (!date) return '';

    const value = new Date(date);
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Load profile information
async function loadProfile() {
    try {
        const data = await apiRequest('/api/auth/profile');
        const user = data.user;

        document.getElementById('full-name').value = user.full_name;
        document.getElementById('email').value = user.email;
        document.getElementById('gender').value = user.gender;
        document.getElementById('dob').value =
            formatDateForInput(user.date_of_birth);

        document.querySelector('[data-user="name"]').textContent =
            user.full_name;

        document.querySelector('[data-user="role"]').textContent =
            user.role;

        document.querySelector('[data-user="uid"]').textContent =
            user.student_id || user.user_id;

        document.querySelector('[data-user="initials"]').textContent =
            user.full_name
                .split(' ')
                .map(part => part[0])
                .join('')
                .substring(0, 2)
                .toUpperCase();

        // Keep the saved user information up to date
        const savedUser = JSON.parse(
            localStorage.getItem('library_user') || '{}'
        );

        localStorage.setItem('library_user', JSON.stringify({
            ...savedUser,
            full_name: user.full_name,
            email: user.email,
            role: user.role
        }));

    } catch (error) {
        profileMessage.textContent = error.message;
        profileMessage.className = 'msg bad';
    }
}

// Edit profile
profileForm.addEventListener('submit', async event => {
    event.preventDefault();

    try {
        const profileData = {
            full_name: document.getElementById('full-name').value.trim(),
            email: document.getElementById('email').value.trim(),
            gender: document.getElementById('gender').value,
            date_of_birth: document.getElementById('dob').value
        };

        const data = await apiRequest('/api/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });

        profileMessage.textContent = data.message;
        profileMessage.className = 'msg ok';

        await loadProfile();

    } catch (error) {
        profileMessage.textContent = error.message;
        profileMessage.className = 'msg bad';
    }
});

// Change password
passwordForm.addEventListener('submit', async event => {
    event.preventDefault();

    const current_password = document.getElementById('old').value;
    const new_password = document.getElementById('new').value;
    const confirm_password = document.getElementById('new2').value;

    try {
        const data = await apiRequest('/api/auth/change-password', {
            method: 'PUT',
            body: JSON.stringify({
                current_password,
                new_password,
                confirm_password
            })
        });

        passwordMessage.textContent = data.message;
        passwordMessage.className = 'msg ok';

        passwordForm.reset();

    } catch (error) {
        passwordMessage.textContent = error.message;
        passwordMessage.className = 'msg bad';
    }
});

// Initial loading
loadProfile();
