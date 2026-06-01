// ===== Dashboard Page - index.js =====

// ===== Update Current Date and Time =====
function updateDateTime() {
    const dateTimeEl = document.getElementById('currentDateTime');
    if (!dateTimeEl) return;
    
    const now = new Date();
    const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' });
    const date = now.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    
    dateTimeEl.textContent = `${dayOfWeek}, ${date} • ${time}`;
}

// ===== Update Dashboard =====
function updateDashboard() {
    const weatherTempEl = document.getElementById('weatherTemp');
    if (weatherTempEl) {
        weatherTempEl.textContent = formatTemperature(24) + ' / Rain';
    }
    updateDateTime();
}

// ===== Listen for Preference Changes =====
window.addEventListener('storage', function(e) {
    if (e.key === 'verdant_preferences') {
        const newPrefs = e.newValue ? JSON.parse(e.newValue) : {};
        if (newPrefs.dark_mode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        updateDashboard();
        console.log('Preferences updated from another tab');
    }
});

// ===== Initialize on Load =====
document.addEventListener('DOMContentLoaded', function() {
    updateDashboard();
    // Update time every second
    setInterval(updateDateTime, 1000);
});
