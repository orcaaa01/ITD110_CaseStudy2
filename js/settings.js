// ===== Settings Page - settings.js =====

// ===== Display Profile Information =====
function displayProfileInformation() {
    const profile = PreferencesManager.loadProfile();
    
    const nameDisplay = document.getElementById('profileDisplayName');
    const emailDisplay = document.getElementById('profileDisplayEmail');
    const estateDisplay = document.getElementById('profileDisplayEstate');
    const phoneDisplay = document.getElementById('profileDisplayPhone');
    
    if (nameDisplay) nameDisplay.textContent = `${profile.firstName} ${profile.lastName}`;
    if (emailDisplay) emailDisplay.textContent = profile.email;
    if (estateDisplay) estateDisplay.textContent = profile.estateName || '-';
    if (phoneDisplay) phoneDisplay.textContent = profile.phone || '-';
}

// ===== Export Data =====
async function collectExportData() {
    const profile = APIClient && APIClient.isAvailable
        ? await APIClient.getProfile()
        : PreferencesManager.loadProfile();

    const preferences = APIClient && APIClient.isAvailable
        ? await APIClient.getPreferences()
        : PreferencesManager.loadPreferences();

    const crops = APIClient && APIClient.isAvailable
        ? await APIClient.getCrops()
        : JSON.parse(localStorage.getItem('verdant_crops') || '{}');

    const fields = APIClient && APIClient.isAvailable
        ? await APIClient.getFields()
        : JSON.parse(localStorage.getItem('verdant_fields') || '{}');

    const equipment = APIClient && APIClient.isAvailable
        ? await APIClient.getEquipment()
        : JSON.parse(localStorage.getItem('verdant_equipment') || '{}');

    return {
        exportedAt: new Date().toISOString(),
        source: APIClient && APIClient.isAvailable ? 'database' : 'localStorage',
        profile,
        preferences,
        crops,
        fields,
        equipment
    };
}

function downloadJsonFile(filename, data) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

async function handleDataExport() {
    try {
        const exportData = await collectExportData();
        const datePart = new Date().toISOString().slice(0, 10);
        downloadJsonFile(`verdant-data-export-${datePart}.json`, exportData);
        console.log('Data export completed');
    } catch (error) {
        console.error('Failed to export data:', error);
        alert('Failed to export data. Please try again.');
    }
}

// ===== Open Edit Profile Modal =====
function openEditProfileModal() {
    const profile = PreferencesManager.loadProfile();
    
    document.getElementById('firstName').value = profile.firstName;
    document.getElementById('lastName').value = profile.lastName;
    document.getElementById('email').value = profile.email;
    document.getElementById('phone').value = profile.phone;
    document.getElementById('estateName').value = profile.estateName;
    
    document.getElementById('editProfileModal').classList.remove('hidden');
}

// ===== Close Edit Profile Modal =====
function closeEditProfileModal() {
    document.getElementById('editProfileModal').classList.add('hidden');
    document.getElementById('profileForm').reset();
}

// ===== Settings Page Initialization =====
function initializeSettings() {
    const prefs = PreferencesManager.loadPreferences();
    const profile = PreferencesManager.loadProfile();

    // Display profile information
    displayProfileInformation();

    // Load preferences into form
    const tempUnit = document.getElementById('temperatureUnit');
    const distUnit = document.getElementById('distanceUnit');
    const currencySelect = document.getElementById('currency');
    const darkModeToggle = document.getElementById('darkMode');
    const emailAlertsToggle = document.getElementById('emailAlerts');
    const smsToggle = document.getElementById('smsNotifications');
    const weeklyToggle = document.getElementById('weeklyReports');

    if (tempUnit) tempUnit.value = prefs.temperature_unit;
    if (distUnit) distUnit.value = prefs.distance_unit;
    if (currencySelect) currencySelect.value = prefs.currency;
    if (darkModeToggle) darkModeToggle.checked = prefs.dark_mode;
    if (emailAlertsToggle) emailAlertsToggle.checked = prefs.email_alerts;
    if (smsToggle) smsToggle.checked = prefs.sms_notifications;
    if (weeklyToggle) weeklyToggle.checked = prefs.weekly_reports;

    // Apply dark mode if enabled
    if (prefs.dark_mode) {
        applyDarkMode(true);
    }

    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', handleDataExport);
    }
}

// ===== Form Handlers =====
const profileForm = document.getElementById('profileForm');
if (profileForm) {
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const profile = {
            firstName: document.getElementById('firstName').value || 'James',
            lastName: document.getElementById('lastName').value || 'Mitchell',
            email: document.getElementById('email').value || 'james@verdantfarms.com',
            phone: document.getElementById('phone').value || '',
            estateName: document.getElementById('estateName').value || ''
        };

        PreferencesManager.saveProfile(profile);
        
        // Show success message
        const msgEl = document.getElementById('profileSaveMsg');
        if (msgEl) {
            msgEl.classList.remove('opacity-0');
            setTimeout(() => {
                msgEl.classList.add('opacity-0');
            }, 3000);
        }

        // Update display and close modal
        displayProfileInformation();
        setTimeout(closeEditProfileModal, 1500);

        console.log('Profile saved:', profile);
    });
}

// ===== Preference Change Handlers =====
const tempUnit = document.getElementById('temperatureUnit');
const distUnit = document.getElementById('distanceUnit');
const currencySelect = document.getElementById('currency');
const darkModeToggle = document.getElementById('darkMode');
const emailAlertsToggle = document.getElementById('emailAlerts');
const smsToggle = document.getElementById('smsNotifications');
const weeklyToggle = document.getElementById('weeklyReports');

if (tempUnit) {
    tempUnit.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.temperature_unit = e.target.value;
        PreferencesManager.savePreferences(prefs);
        console.log('Temperature unit changed to:', e.target.value);
    });
}

if (distUnit) {
    distUnit.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.distance_unit = e.target.value;
        PreferencesManager.savePreferences(prefs);
        console.log('Distance unit changed to:', e.target.value);
    });
}

if (currencySelect) {
    currencySelect.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.currency = e.target.value;
        PreferencesManager.savePreferences(prefs);
        console.log('Currency changed to:', e.target.value);
    });
}

if (darkModeToggle) {
    darkModeToggle.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.dark_mode = e.target.checked;
        PreferencesManager.savePreferences(prefs);
        applyDarkMode(e.target.checked);
        console.log('Dark mode toggled:', e.target.checked);
    });
}

if (emailAlertsToggle) {
    emailAlertsToggle.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.email_alerts = e.target.checked;
        PreferencesManager.savePreferences(prefs);
    });
}

if (smsToggle) {
    smsToggle.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.sms_notifications = e.target.checked;
        PreferencesManager.savePreferences(prefs);
    });
}

if (weeklyToggle) {
    weeklyToggle.addEventListener('change', function(e) {
        const prefs = PreferencesManager.loadPreferences();
        prefs.weekly_reports = e.target.checked;
        PreferencesManager.savePreferences(prefs);
    });
}

// ===== Modal Button Handlers =====
const editProfileBtn = document.getElementById('editProfileBtn');
if (editProfileBtn) {
    editProfileBtn.addEventListener('click', openEditProfileModal);
}

const closeProfileModalBtn = document.getElementById('closeProfileModal');
if (closeProfileModalBtn) {
    closeProfileModalBtn.addEventListener('click', closeEditProfileModal);
}

const cancelProfileBtn = document.getElementById('cancelProfileBtn');
if (cancelProfileBtn) {
    cancelProfileBtn.addEventListener('click', closeEditProfileModal);
}

const editProfileModal = document.getElementById('editProfileModal');
if (editProfileModal) {
    editProfileModal.addEventListener('click', function(e) {
        if (e.target === editProfileModal) {
            closeEditProfileModal();
        }
    });
}

// ===== Initialize on DOM Load =====
document.addEventListener('DOMContentLoaded', initializeSettings);
