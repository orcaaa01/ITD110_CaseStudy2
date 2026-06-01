// ===== Register Page - register.js =====

// ===== Register Form Handler =====
document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const estateName = document.getElementById('estateName').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;

    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');

    // Clear messages
    errorMsg.textContent = '';
    errorMsg.classList.add('opacity-0');
    successMsg.classList.add('opacity-0');

    // Validation
    if (!firstName || !lastName || !email || !phone || !estateName) {
        errorMsg.textContent = 'Please fill in all fields.';
        errorMsg.classList.remove('opacity-0');
        return;
    }

    if (password.length < 6) {
        errorMsg.textContent = 'Password must be at least 6 characters.';
        errorMsg.classList.remove('opacity-0');
        return;
    }

    if (password !== confirmPassword) {
        errorMsg.textContent = 'Passwords do not match.';
        errorMsg.classList.remove('opacity-0');
        return;
    }

    if (!agreeTerms) {
        errorMsg.textContent = 'Please agree to the Terms of Service.';
        errorMsg.classList.remove('opacity-0');
        return;
    }

    // Prepare profile data
    const profile = {
        firstName,
        lastName,
        email,
        phone,
        estateName,
        password  // Include password for API registration
    };

    console.log('Register form submitted with data:', profile);

    // Try to save to database via API
    try {
        const response = await fetch('http://localhost:5000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profile)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Registration failed');
        }

        // Save to localStorage as backup
        const profileData = {
            firstName,
            lastName,
            email,
            phone,
            estateName
        };
        PreferencesManager.saveProfile(profileData);

        // Initialize preferences if they don't exist
        const stored = localStorage.getItem(PreferencesManager.STORAGE_KEY);
        if (!stored) {
            PreferencesManager.savePreferences(PreferencesManager.getDefaults());
        }

        // Show success message and redirect
        successMsg.classList.remove('opacity-0');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);

    } catch (error) {
        console.error('Registration error:', error);
        
        // Fallback to localStorage if API fails
        console.warn('API registration failed, saving to localStorage only');
        
        const profileData = {
            firstName,
            lastName,
            email,
            phone,
            estateName
        };
        PreferencesManager.saveProfile(profileData);

        // Initialize preferences
        const stored = localStorage.getItem(PreferencesManager.STORAGE_KEY);
        if (!stored) {
            PreferencesManager.savePreferences(PreferencesManager.getDefaults());
        }

        // Show success and redirect
        successMsg.classList.remove('opacity-0');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    }
});

// ===== Cross-Tab Dark Mode Sync =====
window.addEventListener('storage', function(e) {
    if (e.key === 'verdant_preferences') {
        const newPrefs = e.newValue ? JSON.parse(e.newValue) : {};
        if (newPrefs.dark_mode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }
});
