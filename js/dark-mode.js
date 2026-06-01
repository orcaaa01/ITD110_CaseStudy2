// ===== Dark Mode Initialization =====
// This runs immediately to prevent visual flash
(function() {
    try {
        const prefs = JSON.parse(localStorage.getItem('verdant_preferences') || '{}');
        if (prefs.dark_mode) {
            document.documentElement.classList.add('dark');
        }
    } catch (e) {}
})();

// Dark mode toggle function
function applyDarkMode(isDarkMode) {
    if (isDarkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}
