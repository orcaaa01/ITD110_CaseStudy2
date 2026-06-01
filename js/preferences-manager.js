// ===== Global Preferences Manager =====
const PreferencesManager = {
    STORAGE_KEY: 'verdant_preferences',
    PROFILE_KEY: 'verdant_profile',
    
    getDefaults() {
        return {
            temperature_unit: 'celsius',
            distance_unit: 'metric',
            currency: 'USD',
            dark_mode: false,
            email_alerts: true,
            sms_notifications: false,
            weekly_reports: true
        };
    },

    getProfileDefaults() {
        return {
            firstName: 'James',
            lastName: 'Mitchell',
            email: 'james@verdantfarms.com',
            phone: '+1 (555) 234-5678',
            estateName: 'Highland Estate Farm'
        };
    },

    loadPreferences() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            const defaults = this.getDefaults();
            if (!stored) return defaults;
            const parsed = JSON.parse(stored);
            return { ...defaults, ...parsed };
        } catch (e) {
            console.error('Error loading preferences:', e);
            return this.getDefaults();
        }
    },

    loadProfile() {
        try {
            const stored = localStorage.getItem(this.PROFILE_KEY);
            const defaults = this.getProfileDefaults();
            if (!stored) return defaults;
            const parsed = JSON.parse(stored);
            return { ...defaults, ...parsed };
        } catch (e) {
            console.error('Error loading profile:', e);
            return this.getProfileDefaults();
        }
    },

    savePreferences(prefs) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(prefs));
            window.dispatchEvent(new StorageEvent('storage', {
                key: this.STORAGE_KEY,
                newValue: JSON.stringify(prefs),
                storageArea: localStorage
            }));
        } catch (e) {
            console.error('Error saving preferences:', e);
        }
    },

    saveProfile(profile) {
        try {
            localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
        } catch (e) {
            console.error('Error saving profile:', e);
        }
    },

    getPreference(key) {
        return this.loadPreferences()[key];
    }
};

// ===== Formatting Functions =====
function formatTemperature(celsius) {
    const unit = PreferencesManager.getPreference('temperature_unit');
    if (unit === 'fahrenheit') {
        return Math.round((celsius * 9/5) + 32) + '°F';
    }
    return celsius + '°C';
}

function formatDistance(kilometers) {
    const unit = PreferencesManager.getPreference('distance_unit');
    if (unit === 'imperial') {
        return (kilometers * 0.621371).toFixed(2) + ' mi';
    }
    return kilometers + ' km';
}

function formatArea(hectares) {
    const unit = PreferencesManager.getPreference('distance_unit');
    if (unit === 'imperial') {
        return (hectares * 2.47105).toFixed(1) + ' acres';
    }
    return hectares.toFixed(1) + ' ha';
}

function formatCurrency(amount) {
    const currency = PreferencesManager.getPreference('currency');
    const symbols = { 'USD': '$', 'EUR': '€', 'GBP': '£' };
    return symbols[currency] + amount.toFixed(2);
}
