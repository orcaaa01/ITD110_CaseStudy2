// ===== Verdant API Client - api-client.js =====
// This utility provides a unified interface for API and localStorage operations
// Automatically falls back to localStorage if API is unavailable

const API_BASE_URL = 'http://localhost:5000/api';

// ===== API Configuration =====
const APIClient = {
    isAvailable: false,
    
    // Test API connection on load
    async checkConnection() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`, { timeout: 3000 });
            this.isAvailable = response.ok;
            console.log(this.isAvailable ? '✓ API connected' : '✗ API unavailable, using localStorage');
            return this.isAvailable;
        } catch (error) {
            this.isAvailable = false;
            console.warn('API not available, falling back to localStorage');
            return false;
        }
    },

    // ===== Profile Methods =====
    async getProfile() {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/profile`);
                return await response.json();
            } catch (error) {
                console.warn('API call failed, falling back to localStorage');
            }
        }
        return PreferencesManager.loadProfile();
    },

    async saveProfile(profile) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/profile`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(profile)
                });
                return await response.json();
            } catch (error) {
                console.warn('API call failed, saving to localStorage');
            }
        }
        PreferencesManager.saveProfile(profile);
        return profile;
    },

    // ===== Preferences Methods =====
    async getPreferences() {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/preferences`);
                return await response.json();
            } catch (error) {
                console.warn('API call failed, falling back to localStorage');
            }
        }
        return PreferencesManager.loadPreferences();
    },

    async savePreferences(prefs) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/preferences`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(prefs)
                });
                return await response.json();
            } catch (error) {
                console.warn('API call failed, saving to localStorage');
            }
        }
        PreferencesManager.savePreferences(prefs);
        return prefs;
    },

    // ===== Crops Methods =====
    async getCrops() {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/crops`);
                const crops = await response.json();
                // Convert array to object format matching localStorage
                const cropsObj = {};
                crops.forEach(crop => {
                    cropsObj[crop.id] = crop;
                });
                return cropsObj;
            } catch (error) {
                console.warn('API call failed, falling back to localStorage');
            }
        }
        return JSON.parse(localStorage.getItem('verdant_crops') || '{}');
    },

    async addCrop(crop) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/crops`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(crop)
                });
                return await response.json();
            } catch (error) {
                console.warn('API call failed, saving to localStorage');
            }
        }
        // Fallback to localStorage
        const crops = JSON.parse(localStorage.getItem('verdant_crops') || '{}');
        crops[crop.id] = crop;
        localStorage.setItem('verdant_crops', JSON.stringify(crops));
        return crop;
    },

    async updateCrop(id, crop) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/crops/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(crop)
                });
                return await response.json();
            } catch (error) {
                console.warn('API call failed, saving to localStorage');
            }
        }
        // Fallback to localStorage
        const crops = JSON.parse(localStorage.getItem('verdant_crops') || '{}');
        crops[id] = { ...crops[id], ...crop };
        localStorage.setItem('verdant_crops', JSON.stringify(crops));
        return crops[id];
    },

    async deleteCrop(id) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/crops/${id}`, {
                    method: 'DELETE'
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API delete failed:', error);
                throw error;
            }
        } else {
            console.warn('API not available, cannot delete from backend');
            throw new Error('API is not available');
        }
    },

    // ===== Fields Methods =====
    async getFields() {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/fields`);
                const fields = await response.json();
                // Convert array to object format matching localStorage
                const fieldsObj = {};
                fields.forEach(field => {
                    fieldsObj[field.id] = field;
                });
                return fieldsObj;
            } catch (error) {
                console.warn('API call failed, falling back to localStorage');
            }
        }
        return JSON.parse(localStorage.getItem('verdant_fields') || '{}');
    },

    async addField(field) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/fields`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(field)
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API add field failed:', error);
                throw error;
            }
        } else {
            console.warn('API not available, cannot add field to backend');
            throw new Error('API is not available');
        }
    },

    async updateField(id, field) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/fields/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(field)
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API update field failed:', error);
                throw error;
            }
        } else {
            console.warn('API not available, cannot update field in backend');
            throw new Error('API is not available');
        }
    },

    async deleteField(id) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/fields/${id}`, {
                    method: 'DELETE'
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API delete field failed:', error);
                throw error;
            }
        } else {
            console.warn('API not available, cannot delete field from backend');
            throw new Error('API is not available');
        }
    },

    // ===== Equipment Methods =====
    async getEquipment() {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/equipment`);
                const equipment = await response.json();
                // Convert array to object format matching localStorage
                const equipObj = {};
                equipment.forEach(equip => {
                    equipObj[equip.id] = equip;
                });
                return equipObj;
            } catch (error) {
                console.warn('API call failed, falling back to localStorage');
            }
        }
        return JSON.parse(localStorage.getItem('verdant_equipment') || '{}');
    },

    async addEquipment(equipment) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/equipment`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(equipment)
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API add equipment failed:', error);
                throw error;
            }
        }
        console.warn('API not available, cannot add equipment to backend');
        throw new Error('API is not available');
    },

    async updateEquipment(id, equipment) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/equipment/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(equipment)
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API update equipment failed:', error);
                throw error;
            }
        }
        console.warn('API not available, cannot update equipment in backend');
        throw new Error('API is not available');
    },

    async deleteEquipment(id) {
        if (this.isAvailable) {
            try {
                const response = await fetch(`${API_BASE_URL}/equipment/${id}`, {
                    method: 'DELETE'
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return await response.json();
            } catch (error) {
                console.error('API delete equipment failed:', error);
                throw error;
            }
        }
        console.warn('API not available, cannot delete equipment from backend');
        throw new Error('API is not available');
    }
};

// Initialize API client on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => APIClient.checkConnection());
} else {
    APIClient.checkConnection();
}
