// ===== Login Page - login.js =====

// ===== Wait for DOM to load =====
window.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe') ? document.getElementById('rememberMe').checked : false;

            const errorMsg = document.getElementById('errorMsg');
            
            // Clear error message
            if (errorMsg) {
                errorMsg.textContent = '';
                errorMsg.classList.add('opacity-0');
            }

            // Validation
            if (!email || !password) {
                if (errorMsg) {
                    errorMsg.textContent = 'Please enter email and password.';
                    errorMsg.classList.remove('opacity-0');
                }
                return;
            }

            try {
                // Try to login via API
                const response = await fetch('http://localhost:5000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Login failed');
                }

                // Save profile to localStorage
                PreferencesManager.saveProfile(data.profile);
                
                // Initialize preferences if they don't exist
                const stored = localStorage.getItem(PreferencesManager.STORAGE_KEY);
                if (!stored) {
                    PreferencesManager.savePreferences(PreferencesManager.getDefaults());
                }

                // Remember me functionality
                if (rememberMe) {
                    localStorage.setItem('verdant_rememberMe', JSON.stringify({ email }));
                } else {
                    localStorage.removeItem('verdant_rememberMe');
                }

                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 500);

            } catch (error) {
                console.error('Login error:', error);
                
                // Fallback to localStorage check
                console.warn('API login failed, checking localStorage');
                try {
                    const stored = localStorage.getItem('verdant_profile');
                    if (stored) {
                        const profile = JSON.parse(stored);
                        
                        // Check if email matches
                        if (profile.email === email) {
                            // For localStorage, we only verify email (password not stored)
                            PreferencesManager.saveProfile(profile);
                            
                            // Initialize preferences
                            const prefStored = localStorage.getItem(PreferencesManager.STORAGE_KEY);
                            if (!prefStored) {
                                PreferencesManager.savePreferences(PreferencesManager.getDefaults());
                            }

                            // Remember me
                            if (rememberMe) {
                                localStorage.setItem('verdant_rememberMe', JSON.stringify({ email }));
                            } else {
                                localStorage.removeItem('verdant_rememberMe');
                            }

                            // Redirect
                            setTimeout(() => {
                                window.location.href = '/dashboard';
                            }, 500);
                            return;
                        }
                    }
                } catch (fallbackError) {
                    console.error('Fallback error:', fallbackError);
                }

                // Show error
                if (errorMsg) {
                    errorMsg.textContent = error.message || 'Login failed. Please try again.';
                    errorMsg.classList.remove('opacity-0');
                }
            }
        });
    }

    // Auto-fill email from Remember Me
    const rememberData = localStorage.getItem('verdant_rememberMe');
    if (rememberData) {
        try {
            const { email } = JSON.parse(rememberData);
            const emailInput = document.getElementById('email');
            const rememberMeCheckbox = document.getElementById('rememberMe');
            
            if (emailInput) emailInput.value = email;
            if (rememberMeCheckbox) rememberMeCheckbox.checked = true;
        } catch (error) {
            console.error('Error restoring remember me:', error);
        }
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
