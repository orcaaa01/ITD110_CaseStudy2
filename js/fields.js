// ===== Fields Page - fields.js =====

const FIELDS_STORAGE_KEY = 'verdant_fields';

// ===== Zone Data =====
const defaultZoneData = {
    'sector-a-12': {
        id: 'sector-a-12',
        name: 'Sector A-12',
        description: 'Northern Plain',
        status: 'Active',
        statusClass: 'bg-green-100 text-green-700',
        area: '28.5 ha',
        ph: '6.9',
        moisture: '72%',
        lastUpdated: 'Today at 14:32'
    },
    'north-plateau': {
        id: 'north-plateau',
        name: 'North Plateau',
        description: 'Elevated Zone',
        status: 'Monitoring',
        statusClass: 'bg-yellow-100 text-yellow-700',
        area: '35.2 ha',
        ph: '6.5',
        moisture: '58%',
        lastUpdated: 'Today at 13:15'
    },
    'greenhouse-4': {
        id: 'greenhouse-4',
        name: 'Greenhouse 4',
        description: 'Controlled Environment',
        status: 'Optimal',
        statusClass: 'bg-blue-100 text-blue-700',
        area: '8.6 ha',
        ph: '7.0',
        moisture: '85%',
        lastUpdated: 'Today at 15:47'
    },
    'east-valley': {
        id: 'east-valley',
        name: 'East Valley',
        description: 'Rotation Zone',
        status: 'Fallow',
        statusClass: 'bg-gray-100 text-gray-700',
        area: '22.1 ha',
        ph: 'N/A',
        moisture: 'N/A',
        lastUpdated: 'Last month'
    }
};

// ===== Get All Fields from Storage =====
function getAllFields() {
    const stored = localStorage.getItem(FIELDS_STORAGE_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    return defaultZoneData;
}

// ===== Normalize pH access (backend uses `pH`, UI uses `ph`) =====
function getFieldPH(field) {
    if (!field) return 'N/A';
    if (field.ph !== undefined && field.ph !== null) return field.ph;
    if (field.pH !== undefined && field.pH !== null) return field.pH;
    return 'N/A';
}

// ===== Save Fields to Storage =====
function saveFields(fields) {
    localStorage.setItem(FIELDS_STORAGE_KEY, JSON.stringify(fields));
}

// ===== Get Status Class =====
function getStatusClass(status) {
    const classes = {
        'Active': 'bg-green-100 text-green-700',
        'Monitoring': 'bg-yellow-100 text-yellow-700',
        'Optimal': 'bg-blue-100 text-blue-700',
        'Fallow': 'bg-gray-100 text-gray-700'
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
}

// ===== Open View Modal =====
function openViewModal(zoneId) {
    const allFields = getAllFields();
    const zone = allFields[zoneId];
    if (!zone) return;

    document.getElementById('modalZoneName').textContent = zone.name;
    document.getElementById('modalZoneName2').textContent = zone.name;
    document.getElementById('modalZoneDescription').textContent = zone.description;
    
    const statusEl = document.getElementById('modalZoneStatus');
    statusEl.textContent = zone.status;
    statusEl.className = 'text-sm font-medium mt-1 inline-block px-2 py-1 rounded text-[9px] font-bold ' + zone.statusClass;
    
    document.getElementById('modalZoneArea').textContent = zone.area;
    document.getElementById('modalZonePH').textContent = getFieldPH(zone);
    document.getElementById('modalZoneMoisture').textContent = zone.moisture;
    
    // Parse moisture percentage for bar
    const moistureNum = parseInt(zone.moisture);
    if (!isNaN(moistureNum)) {
        document.getElementById('modalMoistureBar').style.width = moistureNum + '%';
    }
    
    document.getElementById('modalLastUpdated').textContent = zone.lastUpdated;

    // Show modal
    document.getElementById('viewZoneModal').classList.remove('hidden');
}

// ===== Close View Modal =====
function closeViewModal() {
    document.getElementById('viewZoneModal').classList.add('hidden');
}

// ===== Open Add Field Modal =====
function openAddFieldModal() {
    document.getElementById('addFieldForm').reset();
    document.getElementById('addFieldModal').classList.remove('hidden');
}

// ===== Close Add Field Modal =====
function closeAddFieldModal() {
    document.getElementById('addFieldModal').classList.add('hidden');
    document.getElementById('addFieldForm').reset();
}

// ===== Open Edit Field Modal =====
function openEditFieldModal(fieldId) {
    const allFields = getAllFields();
    const field = allFields[fieldId];
    
    if (!field) return;
    
    // Store the current field ID for submission handler
    window.editingFieldId = fieldId;
    
    // Parse the area value (remove ' ha') - tolerate numeric or string values
    const rawArea = field.area !== undefined && field.area !== null ? field.area : '';
    const areaStr = typeof rawArea === 'string' ? rawArea : String(rawArea);
    const areaValue = areaStr ? areaStr.replace(' ha', '') : '';

    // Parse the moisture value (remove '%') - tolerate numeric or string values
    const rawMoisture = field.moisture !== undefined && field.moisture !== null ? field.moisture : '';
    const moistureStr = typeof rawMoisture === 'string' ? rawMoisture : String(rawMoisture);
    const moistureValue = moistureStr ? moistureStr.replace('%', '') : '';
    
    // Populate form fields
    document.getElementById('editFieldName').value = field.name;
    document.getElementById('editFieldDescription').value = field.description;
    document.getElementById('editFieldArea').value = areaValue;
    document.getElementById('editFieldStatus').value = field.status;
    const phVal = getFieldPH(field);
    document.getElementById('editFieldPH').value = phVal === 'N/A' ? '' : phVal;
    document.getElementById('editFieldMoisture').value = moistureValue === 'N/A' ? '' : moistureValue;
    
    document.getElementById('editFieldModal').classList.remove('hidden');
}

// ===== Close Edit Field Modal =====
function closeEditFieldModal() {
    window.editingFieldId = null;
    document.getElementById('editFieldModal').classList.add('hidden');
    document.getElementById('editFieldForm').reset();
}

// ===== Handle Edit Field Form Submission =====
async function handleEditFieldForm(e) {
    e.preventDefault();
    
    if (!window.editingFieldId) return;
    
    const fieldId = window.editingFieldId;
    const allFields = getAllFields();
    
    const areaValue = document.getElementById('editFieldArea').value;
    const moistureValue = document.getElementById('editFieldMoisture').value;
    
    const updatedField = {
        id: fieldId,
        name: document.getElementById('editFieldName').value,
        description: document.getElementById('editFieldDescription').value,
        status: document.getElementById('editFieldStatus').value,
        statusClass: getStatusClass(document.getElementById('editFieldStatus').value),
        area: areaValue + ' ha',
        ph: document.getElementById('editFieldPH').value || 'N/A',
        moisture: (moistureValue || 'N/A') + (moistureValue ? '%' : ''),
        lastUpdated: 'Just now'
    };
    
    // Send to backend API if available
    if (APIClient && APIClient.isAvailable) {
        try {
            await APIClient.updateField(fieldId, {
                name: updatedField.name,
                description: updatedField.description,
                status: updatedField.status,
                area: areaValue,
                pH: updatedField.ph,
                moisture: moistureValue || '',
                lastUpdated: updatedField.lastUpdated
            });
            console.log('Field updated in backend successfully');
        } catch (error) {
            console.error('Failed to update field in API:', error);
            return;
        }
    }
    
    allFields[fieldId] = updatedField;
    saveFields(allFields);
    closeEditFieldModal();
    renderFieldCards();
}

// ===== Handle Add Field Form Submission =====
async function handleAddFieldForm(e) {
    e.preventDefault();
    
    const allFields = getAllFields();
    
    // Create unique ID from name
    const fieldId = document.getElementById('fieldName').value
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
    
    const areaValue = document.getElementById('fieldArea').value;
    const moistureValue = document.getElementById('fieldMoisture').value;
    
    const newField = {
        id: fieldId,
        name: document.getElementById('fieldName').value,
        description: document.getElementById('fieldDescription').value,
        status: document.getElementById('fieldStatus').value,
        statusClass: getStatusClass(document.getElementById('fieldStatus').value),
        area: areaValue + ' ha',
        ph: document.getElementById('fieldPH').value || 'N/A',
        moisture: (moistureValue || 'N/A') + (moistureValue ? '%' : ''),
        lastUpdated: 'Just now'
    };
    
    // Send to backend API if available
    if (APIClient && APIClient.isAvailable) {
        try {
            await APIClient.addField({
                id: fieldId,
                name: newField.name,
                description: newField.description,
                status: newField.status,
                area: areaValue,
                pH: newField.ph,
                moisture: moistureValue || '',
                lastUpdated: newField.lastUpdated
            });
            console.log('Field added to backend successfully');
        } catch (error) {
            console.error('Failed to add field to API:', error);
            return;
        }
    }
    
    allFields[fieldId] = newField;
    saveFields(allFields);
    closeAddFieldModal();
    renderFieldCards();
}

// ===== Render Field Cards =====
function renderFieldCards() {
    const allFields = getAllFields();
    const container = document.querySelector('[class*="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"]');
    
    if (!container) return;
    
    container.innerHTML = Object.values(allFields).map(field => `
        <div class="border border-gray-100 rounded p-4 hover:border-verdant-primary transition cursor-pointer" data-zone-id="${field.id}">
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h4 class="text-sm font-bold text-gray-900">${field.name}</h4>
                    <p class="text-xs text-gray-400">${field.description}</p>
                </div>
                <span class="text-[10px] font-bold px-2 py-1 rounded ${field.statusClass}">${field.status}</span>
            </div>
                <div class="space-y-2 text-xs">
                <div class="flex justify-between">
                    <span class="text-gray-500">Area:</span>
                    <span class="font-medium">${field.area}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-500">pH Level:</span>
                    <span class="font-medium">${getFieldPH(field)}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-500">Moisture:</span>
                    <span class="font-medium">${field.moisture}</span>
                </div>
            </div>
            <div class="mt-3 flex gap-2">
                <button class="view-zone-btn flex-1 text-[10px] bg-verdant-light text-verdant-dark font-bold py-1 rounded hover:bg-verdant-primary hover:text-white transition" data-zone="${field.id}">View</button>
                <button class="edit-field-btn flex-1 text-[10px] text-gray-400 hover:text-verdant-primary transition" data-field-id="${field.id}">Edit</button>
            </div>
        </div>
    `).join('');
    
    // Re-attach view zone event listeners
    document.querySelectorAll('.view-zone-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const zoneId = this.dataset.zone;
            openViewModal(zoneId);
        });
    });
    
    // Re-attach edit field event listeners
    document.querySelectorAll('.edit-field-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const fieldId = this.dataset.fieldId;
            openEditFieldModal(fieldId);
        });
    });
}

// ===== Update Fields Display =====
function updateFieldsDisplay() {
    const totalAreaEl = document.getElementById('totalArea');
    if (totalAreaEl) {
        totalAreaEl.textContent = formatArea(142.5);
    }

    // Update average soil pH
    const avgPHEl = document.getElementById('avgSoilPH');
    if (avgPHEl) {
        const allFields = getAllFields();
        const phValues = Object.values(allFields).map(f => {
            const ph = getFieldPH(f);
            const n = parseFloat(ph);
            return isNaN(n) ? null : n;
        }).filter(v => v !== null);

        if (phValues.length === 0) {
            avgPHEl.textContent = '-';
        } else {
            const sum = phValues.reduce((a, b) => a + b, 0);
            const avg = sum / phValues.length;
            avgPHEl.textContent = (Math.round(avg * 10) / 10).toString();
        }
    }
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
        updateFieldsDisplay();
    }
});

// ===== Initialize on Load =====
document.addEventListener('DOMContentLoaded', function() {
    updateFieldsDisplay();
    renderFieldCards();
    
    // Set up Add Field button
    const addNewFieldBtn = document.getElementById('addNewFieldBtn');
    if (addNewFieldBtn) {
        addNewFieldBtn.addEventListener('click', openAddFieldModal);
    }
    
    // Set up Add Field Form
    const addFieldForm = document.getElementById('addFieldForm');
    if (addFieldForm) {
        addFieldForm.addEventListener('submit', handleAddFieldForm);
    }
    
    // Set up Add Field Modal close buttons
    const closeAddFieldModal_btn = document.getElementById('closeAddFieldModal');
    if (closeAddFieldModal_btn) {
        closeAddFieldModal_btn.addEventListener('click', closeAddFieldModal);
    }
    
    const cancelAddFieldBtn = document.getElementById('cancelAddFieldBtn');
    if (cancelAddFieldBtn) {
        cancelAddFieldBtn.addEventListener('click', closeAddFieldModal);
    }
    
    // Close add field modal when clicking outside
    const addFieldModal = document.getElementById('addFieldModal');
    if (addFieldModal) {
        addFieldModal.addEventListener('click', function(e) {
            if (e.target === addFieldModal) {
                closeAddFieldModal();
            }
        });
    }
    
    // Set up View Zone buttons
    document.querySelectorAll('.view-zone-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const zoneId = this.dataset.zone;
            openViewModal(zoneId);
        });
    });

    // Delegated click handler for Edit buttons (handles static and dynamic cards)
    const fieldsContainer = document.querySelector('[class*="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"]');
    if (fieldsContainer) {
        fieldsContainer.addEventListener('click', function(e) {
            const btn = e.target.closest('button');
            if (!btn) return;

            // Ignore view buttons
            if (btn.classList.contains('view-zone-btn')) return;

            // Detect edit intent: has data-field-id or button text includes 'edit'
            const isEdit = btn.dataset.fieldId || (btn.textContent && btn.textContent.trim().toLowerCase().includes('edit'));
            if (!isEdit) return;

            e.preventDefault();
            const fieldId = btn.dataset.fieldId || btn.closest('[data-zone-id]')?.dataset.zoneId;
            if (fieldId) {
                openEditFieldModal(fieldId);
            }
        });
    }
    
    // Set up modal close buttons
    const closeViewModal_btn = document.getElementById('closeViewModal');
    if (closeViewModal_btn) {
        closeViewModal_btn.addEventListener('click', closeViewModal);
    }
    
    const closeViewModalBtn = document.getElementById('closeViewModalBtn');
    if (closeViewModalBtn) {
        closeViewModalBtn.addEventListener('click', closeViewModal);
    }
    
    // Close modal when clicking outside
    const viewZoneModal = document.getElementById('viewZoneModal');
    if (viewZoneModal) {
        viewZoneModal.addEventListener('click', function(e) {
            if (e.target === viewZoneModal) {
                closeViewModal();
            }
        });
    }
    
    // Set up Edit Field Form
    const editFieldForm = document.getElementById('editFieldForm');
    if (editFieldForm) {
        editFieldForm.addEventListener('submit', handleEditFieldForm);
    }
    
    // Set up Edit Field Modal close buttons
    const closeEditFieldModal_btn = document.getElementById('closeEditFieldModal');
    if (closeEditFieldModal_btn) {
        closeEditFieldModal_btn.addEventListener('click', closeEditFieldModal);
    }
    
    const cancelEditFieldBtn = document.getElementById('cancelEditFieldBtn');
    if (cancelEditFieldBtn) {
        cancelEditFieldBtn.addEventListener('click', closeEditFieldModal);
    }
    
    // Close edit field modal when clicking outside
    const editFieldModal = document.getElementById('editFieldModal');
    if (editFieldModal) {
        editFieldModal.addEventListener('click', function(e) {
            if (e.target === editFieldModal) {
                closeEditFieldModal();
            }
        });
    }
});
