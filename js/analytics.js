// ===== Analytics Page - analytics.js =====

// Currency conversion rates (USD as base)
const CONVERSION_RATES = {
    'USD': 1.0,
    'EUR': 0.92,
    'GBP': 0.79
};

function convertCurrency(amountInUSD, targetCurrency) {
    return amountInUSD * (CONVERSION_RATES[targetCurrency] || 1.0);
}

function applyPreferences() {
    // Update cost per kg card based on currency preference
    const costPerKgDisplay = document.getElementById('costPerKgDisplay');
    if (costPerKgDisplay) {
        const text = costPerKgDisplay.textContent.trim();
        const amountInUSD = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (!isNaN(amountInUSD)) {
            const currency = PreferencesManager.getPreference('currency');
            const symbols = { 'USD': '$', 'EUR': '€', 'GBP': '£' };
            const convertedAmount = convertCurrency(amountInUSD, currency);
            costPerKgDisplay.textContent = symbols[currency] + convertedAmount.toFixed(2);
        }
    }
    
    // Update revenue figures based on currency preference
    const revenueCells = document.querySelectorAll('td');
    revenueCells.forEach(cell => {
        const text = cell.textContent.trim();
        if (text.startsWith('$') && text.includes(',')) {
            const amountInUSD = parseFloat(text.replace(/[^0-9.]/g, ''));
            if (!isNaN(amountInUSD)) {
                const currency = PreferencesManager.getPreference('currency');
                const symbols = { 'USD': '$', 'EUR': '€', 'GBP': '£' };
                const convertedAmount = convertCurrency(amountInUSD, currency);
                cell.textContent = symbols[currency] + convertedAmount.toFixed(0);
            }
        }
    });
}

window.addEventListener('storage', function(e) {
    if (e.key === 'verdant_preferences') {
        const newPrefs = e.newValue ? JSON.parse(e.newValue) : {};
        if (newPrefs.dark_mode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        applyPreferences();
    }
});

document.addEventListener('DOMContentLoaded', applyPreferences);
