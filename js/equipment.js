// ===== Equipment Page - equipment.js =====

const EQUIPMENT_STORAGE_KEY = 'verdant_equipment';
const FIELDS_STORAGE_KEY = 'verdant_fields';
let editingEquipmentId = null;
let cachedFields = {};

function getFieldEntries() {
    const fieldEntries = Object.entries(cachedFields || {});
    if (fieldEntries.length > 0) return cachedFields;

    const stored = localStorage.getItem(FIELDS_STORAGE_KEY);
    if (!stored) return {};

    try {
        cachedFields = JSON.parse(stored) || {};
    } catch (error) {
        console.error('Failed to parse stored fields:', error);
        cachedFields = {};
    }

    return cachedFields;
}

function getFieldLabel(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field.name || field.fieldZone || field.id || '';
}

async function loadFields() {
    if (typeof APIClient !== 'undefined' && APIClient && APIClient.isAvailable) {
        try {
            const apiFields = await APIClient.getFields();
            cachedFields = apiFields || {};
            localStorage.setItem(FIELDS_STORAGE_KEY, JSON.stringify(cachedFields));
            return cachedFields;
        } catch (error) {
            console.error('Failed to load fields from API:', error);
        }
    }

    return getFieldEntries();
}

async function populateFieldZoneDropdowns() {
    const fields = await loadFields();
    const options = ['<option value="">Select a field zone...</option>'];

    Object.entries(fields).forEach(([fieldId, field]) => {
        const label = getFieldLabel(field);
        if (label) {
            options.push(`<option value="${fieldId}">${label}</option>`);
        }
    });

    const registerSelect = document.getElementById('equipmentFieldZone');
    if (registerSelect) {
        const selected = registerSelect.value;
        registerSelect.innerHTML = options.join('');
        if (selected) registerSelect.value = selected;
    }

    const editSelect = document.getElementById('editEquipmentFieldZone');
    if (editSelect) {
        const selected = editSelect.value;
        editSelect.innerHTML = options.join('');
        if (selected) editSelect.value = selected;
    }
}

// ===== Get Next Equipment ID =====
function getNextEquipmentId() {
    const equipment = getAllEquipment();
    const ids = Object.keys(equipment)
        .map(id => parseInt(id.replace('EQP-', '')))
        .filter(n => !isNaN(n));
    
    const maxId = ids.length > 0 ? Math.max(...ids) : 0;
    return 'EQP-' + String(maxId + 1).padStart(3, '0');
}

// ===== Get All Equipment from Storage =====
function getAllEquipment() {
    const stored = localStorage.getItem(EQUIPMENT_STORAGE_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    return getDefaultEquipment();
}

// ===== Get Default Equipment =====
function getDefaultEquipment() {
    return {
        'EQP-001': {
            id: 'EQP-001',
            type: 'Tractor',
            model: 'John Deere 8320R',
            status: 'Operational',
            serviceDate: 'Jun 15, 2026'
        },
        'EQP-002': {
            id: 'EQP-002',
            type: 'Harvester',
            model: 'CLAAS Lexion 600',
            status: 'Maintenance',
            serviceDate: 'OVERDUE'
        },
        'EQP-003': {
            id: 'EQP-003',
            type: 'Sprayer',
            model: 'Case IH Patriot 3250',
            status: 'Operational',
            serviceDate: 'Jul 22, 2026'
        },
        'EQP-004': {
            id: 'EQP-004',
            type: 'Planter',
            model: 'AGCO Fendt Planter',
            status: 'Operational',
            serviceDate: 'Aug 10, 2026'
        },
        'EQP-005': {
            id: 'EQP-005',
            type: 'Irrigation Pump',
            model: 'Xylem 30 kW',
            status: 'Operational',
            serviceDate: 'Sep 01, 2026'
        },
        'EQP-006': {
            id: 'EQP-006',
            type: 'Cultivator',
            model: 'Kuhn Versatile',
            status: 'Operational',
            serviceDate: 'Jun 28, 2026'
        },
        'EQP-007': {
            id: 'EQP-007',
            type: 'Soil Sensor Array',
            model: 'Trimble GreenSeekerTM',
            status: 'Operational',
            serviceDate: 'Oct 05, 2026'
        }
    };
}

// ===== Save Equipment to Storage =====
function saveEquipment(equipment) {
    localStorage.setItem(EQUIPMENT_STORAGE_KEY, JSON.stringify(equipment));
}

// ===== Get Status Badge Class =====
function getStatusBadgeClass(status) {
    const classes = {
        'Operational': 'bg-green-100 text-green-700',
        'Maintenance': 'bg-yellow-100 text-yellow-700',
        'Inactive': 'bg-gray-100 text-gray-700',
        'In Repair': 'bg-red-100 text-red-700'
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
}

// ===== Update Summary Cards =====
function updateEquipmentSummary() {
    const totalEquipmentEl = document.getElementById('totalEquipmentCount');
    const operationalEquipmentEl = document.getElementById('operationalEquipmentCount');
    const fleetHealthEl = document.getElementById('fleetHealthPercent');
    const maintenanceDueEl = document.getElementById('maintenanceDueCount');

    if (!totalEquipmentEl && !operationalEquipmentEl && !fleetHealthEl && !maintenanceDueEl) {
        return;
    }

    const equipment = Object.values(getAllEquipment());
    const totalCount = equipment.length;
    const operationalCount = equipment.filter(item => (item.status || '') === 'Operational').length;
    const maintenanceCount = equipment.filter(item => (item.status || '') === 'Maintenance').length;
    const fleetHealthPercent = totalCount > 0 ? Math.round((operationalCount / totalCount) * 100) : 0;

    if (totalEquipmentEl) totalEquipmentEl.textContent = String(totalCount);
    if (operationalEquipmentEl) operationalEquipmentEl.textContent = `${operationalCount} operational`;
    if (fleetHealthEl) fleetHealthEl.textContent = `${fleetHealthPercent}%`;
    if (maintenanceDueEl) maintenanceDueEl.textContent = String(maintenanceCount);
}

// ===== Format Date for Display =====
function formatDateDisplay(dateStr) {
    if (!dateStr) return '-';
    if (dateStr === 'OVERDUE') return 'OVERDUE';

    if (typeof dateStr === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
        return dateStr;
    }

    let date;

    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [year, month, day] = dateStr.split('-').map(Number);
        date = new Date(year, month - 1, day);
    } else {
        date = new Date(dateStr);
    }

    if (isNaN(date.getTime())) return dateStr;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

function normalizeDateForInput(dateStr) {
    if (!dateStr || dateStr === 'OVERDUE') return '';

    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
    }

    if (typeof dateStr === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
        const [month, day, year] = dateStr.split('/').map(Number);
        return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return '';

    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    const year = parsed.getFullYear();
    return `${year}-${month}-${day}`;
}

async function openEditModal(equipmentId) {
    const equipment = getAllEquipment()[equipmentId];
    if (!equipment) return;

    editingEquipmentId = equipmentId;
    await populateFieldZoneDropdowns();

    const typeEl = document.getElementById('editEquipmentType');
    const modelEl = document.getElementById('editEquipmentModel');
    const statusEl = document.getElementById('editEquipmentStatus');
    const serviceDateEl = document.getElementById('editEquipmentServiceDate');
    const fieldZoneEl = document.getElementById('editEquipmentFieldZone');
    const yearEl = document.getElementById('editEquipmentYear');

    if (typeEl) typeEl.value = equipment.type || '';
    if (modelEl) modelEl.value = equipment.model || '';
    if (statusEl) statusEl.value = equipment.status || 'Operational';
    if (serviceDateEl) serviceDateEl.value = normalizeDateForInput(equipment.serviceDate);
    if (fieldZoneEl) {
        const preferredValue = equipment.fieldId || '';
        if (preferredValue) {
            fieldZoneEl.value = preferredValue;
        } else if (equipment.fieldZone) {
            const match = Array.from(fieldZoneEl.options).find(option => option.text === equipment.fieldZone);
            fieldZoneEl.value = match ? match.value : '';
        } else {
            fieldZoneEl.value = '';
        }
    }
    if (yearEl) yearEl.value = equipment.year && equipment.year !== 'N/A' ? equipment.year : '';

    document.getElementById('editEquipmentModal').classList.remove('hidden');
}

function closeEditModal() {
    editingEquipmentId = null;
    const form = document.getElementById('editEquipmentForm');
    if (form) form.reset();
    document.getElementById('editEquipmentModal').classList.add('hidden');
}

function handleEditEquipmentForm(e) {
    e.preventDefault();

    if (!editingEquipmentId) return;

    const equipment = getAllEquipment();
    const existing = equipment[editingEquipmentId];
    if (!existing) return;

    const updatedEquipment = {
        ...existing,
        type: document.getElementById('editEquipmentType').value,
        model: document.getElementById('editEquipmentModel').value,
        status: document.getElementById('editEquipmentStatus').value,
        serviceDate: formatDateDisplay(document.getElementById('editEquipmentServiceDate').value),
        fieldId: document.getElementById('editEquipmentFieldZone').value.trim(),
        fieldZone: document.getElementById('editEquipmentFieldZone').selectedOptions[0]
            ? document.getElementById('editEquipmentFieldZone').selectedOptions[0].text
            : '',
        year: document.getElementById('editEquipmentYear').value || 'N/A'
    };

    equipment[editingEquipmentId] = updatedEquipment;
    saveEquipment(equipment);
    closeEditModal();
    renderEquipmentTable();
}

// ===== Open Register Equipment Modal =====
async function openRegisterModal() {
    document.getElementById('registerEquipmentForm').reset();
    await populateFieldZoneDropdowns();
    document.getElementById('registerEquipmentModal').classList.remove('hidden');
}

// ===== Close Register Equipment Modal =====
function closeRegisterModal() {
    document.getElementById('registerEquipmentModal').classList.add('hidden');
    document.getElementById('registerEquipmentForm').reset();
}

// ===== Handle Register Equipment Form Submission =====
function handleRegisterEquipmentForm(e) {
    e.preventDefault();
    
    const equipment = getAllEquipment();
    const newId = getNextEquipmentId();
    
    const selectedField = document.getElementById('equipmentFieldZone');
    const selectedFieldOption = selectedField && selectedField.selectedOptions[0] ? selectedField.selectedOptions[0] : null;

    const newEquipment = {
        id: newId,
        type: document.getElementById('equipmentType').value,
        model: document.getElementById('equipmentModel').value,
        status: document.getElementById('equipmentStatus').value,
        serviceDate: formatDateDisplay(document.getElementById('equipmentServiceDate').value),
        fieldId: selectedField ? selectedField.value : '',
        fieldZone: selectedFieldOption ? selectedFieldOption.text : '',
        year: document.getElementById('equipmentYear').value || 'N/A'
    };
    
    equipment[newId] = newEquipment;
    saveEquipment(equipment);
    closeRegisterModal();
    renderEquipmentTable();
}

// ===== Render Equipment Table =====
function renderEquipmentTable() {
    const equipment = getAllEquipment();
    const tbody = document.querySelector('tbody');
    
    if (!tbody) return;

    updateEquipmentSummary();
    
    tbody.innerHTML = Object.values(equipment).map(item => `
        <tr class="hover:bg-verdant-light/50 transition">
            <td class="p-6 font-bold">${item.id}</td>
            <td class="p-6">${item.type}</td>
            <td class="p-6 text-gray-500">${item.model}</td>
            <td class="p-6 text-gray-500">${item.fieldZone || item.fieldId || '-'}</td>
            <td class="p-6"><span class="text-[10px] font-bold px-2 py-1 rounded ${getStatusBadgeClass(item.status)}">${item.status}</span></td>
            <td class="p-6 ${item.serviceDate === 'OVERDUE' ? 'text-red-500 font-bold' : ''}">${formatDateDisplay(item.serviceDate)}</td>
            <td class="p-6 text-right space-x-3">
                <button class="text-gray-300 hover:text-verdant-primary transition edit-equipment-btn" data-id="${item.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="text-gray-300 hover:text-blue-400 transition" title="View Details"><i class="fa-solid fa-info-circle"></i></button>
            </td>
        </tr>
    `).join('');

        document.querySelectorAll('.edit-equipment-btn').forEach(button => {
        button.addEventListener('click', function() {
            openEditModal(this.dataset.id);
        });
    });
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
    }
    if (e.key === EQUIPMENT_STORAGE_KEY) {
        updateEquipmentSummary();
        renderEquipmentTable();
    }
});

// ===== Initialize on Load =====
document.addEventListener('DOMContentLoaded', function() {
    updateEquipmentSummary();
    renderEquipmentTable();
    
    // Set up Register Equipment button
    const registerEquipmentBtn = document.getElementById('registerEquipmentBtn');
    if (registerEquipmentBtn) {
        registerEquipmentBtn.addEventListener('click', function() {
            openRegisterModal();
        });
    }

    populateFieldZoneDropdowns();
    
    // Set up Register Equipment Form
    const registerEquipmentForm = document.getElementById('registerEquipmentForm');
    if (registerEquipmentForm) {
        registerEquipmentForm.addEventListener('submit', handleRegisterEquipmentForm);
    }

    const editEquipmentForm = document.getElementById('editEquipmentForm');
    if (editEquipmentForm) {
        editEquipmentForm.addEventListener('submit', handleEditEquipmentForm);
    }
    
    // Set up Modal close buttons
    const closeRegisterModal_btn = document.getElementById('closeRegisterModal');
    if (closeRegisterModal_btn) {
        closeRegisterModal_btn.addEventListener('click', closeRegisterModal);
    }

    const closeEditModalBtn = document.getElementById('closeEditModal');
    if (closeEditModalBtn) {
        closeEditModalBtn.addEventListener('click', closeEditModal);
    }
    
    const cancelRegisterBtn = document.getElementById('cancelRegisterBtn');
    if (cancelRegisterBtn) {
        cancelRegisterBtn.addEventListener('click', closeRegisterModal);
    }

    const cancelEditEquipmentBtn = document.getElementById('cancelEditEquipmentBtn');
    if (cancelEditEquipmentBtn) {
        cancelEditEquipmentBtn.addEventListener('click', closeEditModal);
    }
    
    // Close modal when clicking outside
    const registerEquipmentModal = document.getElementById('registerEquipmentModal');
    if (registerEquipmentModal) {
        registerEquipmentModal.addEventListener('click', function(e) {
            if (e.target === registerEquipmentModal) {
                closeRegisterModal();
            }
        });
    }

    const editEquipmentModal = document.getElementById('editEquipmentModal');
    if (editEquipmentModal) {
        editEquipmentModal.addEventListener('click', function(e) {
            if (e.target === editEquipmentModal) {
                closeEditModal();
            }
        });
    }
});
