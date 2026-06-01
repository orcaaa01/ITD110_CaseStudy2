// ===== Inventory Page - inventory.js =====

const CROPS_STORAGE_KEY = 'verdant_crops';

// ===== Sort State =====
let sortState = {
    field: 'name',
    direction: 'desc' // 'asc' or 'desc'
};

// ===== Edit State =====
let editingCropId = null;

// ===== Get Crops from Storage =====
function getCrops() {
    const stored = localStorage.getItem(CROPS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : getDefaultCrops();
}

// ===== Get Default Crops =====
function getDefaultCrops() {
    return [
        {
            id: 1,
            name: 'Highland Arabica',
            variety: 'Bourbon',
            location: 'Sector A-12',
            plantDate: '2026-03-12',
            harvestDate: '2026-09-15',
            quantity: 5000,
            status: 'Growing',
            soil: 'Excellent',
            water: 'Adequate'
        },
        {
            id: 2,
            name: 'Organic Barley',
            variety: 'Two-Row',
            location: 'North Plateau',
            plantDate: '2026-02-01',
            harvestDate: '2026-07-20',
            quantity: 3200,
            status: 'Maturing',
            soil: 'Good',
            water: 'Well Watered'
        }
    ];
}

// ===== Save Crops to Storage =====
function saveCrops(crops) {
    localStorage.setItem(CROPS_STORAGE_KEY, JSON.stringify(crops));
    broadcastCropUpdate();
}

// ===== Broadcast Crop Update =====
function broadcastCropUpdate() {
    window.dispatchEvent(new StorageEvent('storage', {
        key: CROPS_STORAGE_KEY,
        newValue: localStorage.getItem(CROPS_STORAGE_KEY)
    }));
}

// ===== Format Date for Display =====
function formatDateDisplay(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ===== Get Status Badge Color =====
function getStatusBadgeColor(status) {
    const colors = {
        'Germinating': 'bg-purple-100 text-purple-700',
        'Growing': 'bg-green-100 text-green-700',
        'Maturing': 'bg-yellow-100 text-yellow-700',
        'Ready to Harvest': 'bg-orange-100 text-orange-700',
        'Harvested': 'bg-gray-100 text-gray-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
}

// ===== Get Soil Badge Color =====
function getSoilBadgeColor(soil) {
    const colors = {
        'Excellent': 'bg-blue-100 text-blue-700',
        'Good': 'bg-blue-100 text-blue-700',
        'Fair': 'bg-yellow-100 text-yellow-700',
        'Poor': 'bg-red-100 text-red-700'
    };
    return colors[soil] || 'bg-gray-100 text-gray-700';
}

// ===== Get Water Badge Color =====
function getWaterBadgeColor(water) {
    const colors = {
        'Well Watered': 'bg-green-100 text-green-700',
        'Adequate': 'bg-blue-100 text-blue-700',
        'Needs Water': 'bg-orange-100 text-orange-700'
    };
    return colors[water] || 'bg-gray-100 text-gray-700';
}

// ===== Sort Crops =====
function sortCrops(crops) {
    const sorted = [...crops];
    const isAscending = sortState.direction === 'asc';
    
    sorted.sort((a, b) => {
        let aVal, bVal;
        
        if (sortState.field === 'name') {
            aVal = a.name.toLowerCase();
            bVal = b.name.toLowerCase();
        } else if (sortState.field === 'plantDate') {
            aVal = new Date(a.plantDate);
            bVal = new Date(b.plantDate);
        } else if (sortState.field === 'status') {
            aVal = a.status.toLowerCase();
            bVal = b.status.toLowerCase();
        }
        
        if (aVal < bVal) return isAscending ? -1 : 1;
        if (aVal > bVal) return isAscending ? 1 : -1;
        return 0;
    });
    
    return sorted;
}

// ===== Update Sort Button UI =====
function updateSortButtonUI() {
    document.querySelectorAll('.sort-btn').forEach(btn => {
        const field = btn.dataset.sort;
        const icon = btn.querySelector('i');
        
        if (field === sortState.field) {
            btn.classList.add('text-verdant-primary');
            btn.classList.remove('text-gray-400');
            // Update arrow direction
            if (sortState.direction === 'asc') {
                icon.classList.remove('fa-arrow-down');
                icon.classList.add('fa-arrow-up');
            } else {
                icon.classList.add('fa-arrow-down');
                icon.classList.remove('fa-arrow-up');
            }
        } else {
            btn.classList.remove('text-verdant-primary');
            btn.classList.add('text-gray-400');
            icon.classList.add('fa-arrow-down');
            icon.classList.remove('fa-arrow-up');
        }
    });
}

// ===== Handle Sort Button Click =====
function handleSortClick(field) {
    if (sortState.field === field) {
        // Toggle direction if clicking same field
        sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
        // Set new field with descending default
        sortState.field = field;
        sortState.direction = 'desc';
    }
    
    updateSortButtonUI();
    
    // Re-render with current search if active
    const searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value) {
        handleSearch(searchInput.value);
    } else {
        renderCropsTable();
    }
}

// ===== Get Fields =====
function getFields() {
    const stored = localStorage.getItem('verdant_fields');
    if (stored) {
        return JSON.parse(stored);
    }
    // Return default fields if not stored
    return {
        'sector-a-12': { name: 'Sector A-12' },
        'north-plateau': { name: 'North Plateau' },
        'greenhouse-4': { name: 'Greenhouse 4' },
        'east-valley': { name: 'East Valley' }
    };
}

// ===== Populate Field Dropdowns =====
function populateFieldDropdowns() {
    const fields = getFields();
    
    // Populate add crop dropdown
    const addLocationSelect = document.getElementById('cropLocation');
    if (addLocationSelect) {
        const currentValue = addLocationSelect.value;
        addLocationSelect.innerHTML = '<option value="">Select a field...</option>' +
            Object.entries(fields).map(([id, field]) => `<option value="${id}">${field.name}</option>`).join('');
        if (currentValue) addLocationSelect.value = currentValue;
    }
    
    // Populate edit crop dropdown
    const editLocationSelect = document.getElementById('editCropLocation');
    if (editLocationSelect) {
        const currentValue = editLocationSelect.value;
        editLocationSelect.innerHTML = '<option value="">Select a field...</option>' +
            Object.entries(fields).map(([id, field]) => `<option value="${id}">${field.name}</option>`).join('');
        if (currentValue) editLocationSelect.value = currentValue;
    }
}

// ===== Render Crops Table =====
function renderCropsTable(cropsToRender = null) {
    const tbody = document.getElementById('cropTableBody');
    if (!tbody) return;

    let crops = cropsToRender || getCrops();
    
    // Apply sorting
    crops = sortCrops(crops);
    
    if (crops.length === 0) {
        tbody.innerHTML = '<tr><td class="p-6 text-center text-gray-400 col-span-10">No crops added yet</td></tr>';
        return;
    }

    tbody.innerHTML = crops.map(crop => `
        <tr class="hover:bg-verdant-light/50 transition">
            <td class="p-4 font-medium text-gray-900">${crop.name}</td>
            <td class="p-4 text-gray-500">${crop.variety}</td>
            <td class="p-4 text-gray-500">${crop.location}</td>
            <td class="p-4 text-gray-500">${formatDateDisplay(crop.plantDate)}</td>
            <td class="p-4 text-gray-500">${formatDateDisplay(crop.harvestDate)}</td>
            <td class="p-4 text-gray-500">${crop.quantity.toLocaleString()}</td>
            <td class="p-4"><span class="px-2 py-1 rounded text-[9px] font-bold uppercase ${getStatusBadgeColor(crop.status)}">${crop.status}</span></td>
            <td class="p-4"><span class="px-2 py-1 rounded text-[9px] font-bold ${getSoilBadgeColor(crop.soil)}">${crop.soil}</span></td>
            <td class="p-4"><span class="px-2 py-1 rounded text-[9px] font-bold ${getWaterBadgeColor(crop.water)}">${crop.water}</span></td>
            <td class="p-4 text-right space-x-2">
                ${crop.status === 'Ready to Harvest' ? `<button class="text-gray-300 hover:text-yellow-500 transition harvest-crop" data-id="${crop.id}" title="Mark as Harvested"><i class="fa-solid fa-check-circle"></i></button>` : ''}
                <button class="text-gray-300 hover:text-verdant-primary transition edit-crop" data-id="${crop.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="text-gray-300 hover:text-red-400 transition delete-crop" data-id="${crop.id}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </td>
        </tr>
    `).join('');

    // Add event listeners to edit/delete buttons
    document.querySelectorAll('.edit-crop').forEach(btn => {
        btn.addEventListener('click', function() {
            const cropId = parseInt(this.dataset.id);
            const crop = getCrops().find(c => c.id === cropId);
            if (crop) openEditModal(crop);
        });
    });

    document.querySelectorAll('.delete-crop').forEach(btn => {
        btn.addEventListener('click', async function() {
            if (confirm('Delete this crop?')) {
                const cropId = parseInt(this.dataset.id);
                let deleteSuccess = false;
                
                // Delete from backend API if available
                if (APIClient && APIClient.isAvailable) {
                    try {
                        await APIClient.deleteCrop(cropId.toString());
                        deleteSuccess = true;
                        console.log('Crop deleted from backend successfully');
                    } catch (error) {
                        console.error('Failed to delete crop from API:', error);
                        deleteSuccess = false;
                    }
                }
                
                // Only delete from local storage if API delete was successful or API is unavailable
                if (deleteSuccess || !APIClient || !APIClient.isAvailable) {
                    const updatedCrops = getCrops().filter(c => c.id !== cropId);
                    saveCrops(updatedCrops);
                    renderCropsTable();
                }
            }
        });
    });

    // Add event listeners to harvest buttons
    document.querySelectorAll('.harvest-crop').forEach(btn => {
        btn.addEventListener('click', async function() {
            if (confirm('Mark this crop as harvested?')) {
                const cropId = parseInt(this.dataset.id);
                const crops = getCrops();
                const cropIndex = crops.findIndex(c => c.id === cropId);
                
                if (cropIndex === -1) return;
                
                // Update status to Harvested
                crops[cropIndex].status = 'Harvested';
                
                // Send to backend API if available
                if (APIClient && APIClient.isAvailable) {
                    try {
                        await APIClient.updateCrop(cropId.toString(), {
                            cropName: crops[cropIndex].name,
                            cropVariety: crops[cropIndex].variety,
                            cropLocation: crops[cropIndex].location,
                            fieldId: crops[cropIndex].fieldId,
                            cropPlantDate: crops[cropIndex].plantDate,
                            cropHarvestDate: crops[cropIndex].harvestDate,
                            cropQuantity: crops[cropIndex].quantity,
                            cropStatus: 'Harvested',
                            cropSoilCondition: crops[cropIndex].soil,
                            cropWaterStatus: crops[cropIndex].water
                        });
                        console.log('Crop marked as harvested in backend successfully');
                    } catch (error) {
                        console.error('Failed to mark crop as harvested in API:', error);
                        return;
                    }
                }
                
                saveCrops(crops);
                renderCropsTable();
            }
        });
    });
}

// ===== Open Edit Modal =====
function openEditModal(crop) {
    editingCropId = crop.id;
    document.getElementById('editCropName').value = crop.name;
    document.getElementById('editCropVariety').value = crop.variety;
    document.getElementById('editCropPlantDate').value = crop.plantDate;
    document.getElementById('editCropHarvestDate').value = crop.harvestDate;
    document.getElementById('editCropQuantity').value = crop.quantity;
    document.getElementById('editCropStatus').value = crop.status;
    document.getElementById('editCropSoilCondition').value = crop.soil;
    document.getElementById('editCropWaterStatus').value = crop.water;
    
    // Populate dropdown and set value
    populateFieldDropdowns();
    
    // Set field ID if available, otherwise try to find it by field name
    if (crop.fieldId) {
        document.getElementById('editCropLocation').value = crop.fieldId;
    } else if (crop.location) {
        // Backwards compatibility: find field by name
        const fields = getFields();
        const fieldId = Object.entries(fields).find(([id, field]) => field.name === crop.location)?.[0] || '';
        document.getElementById('editCropLocation').value = fieldId;
    }
    
    // Show modal
    document.getElementById('editCropModal').classList.remove('hidden');
}

// ===== Close Edit Modal =====
function closeEditModal() {
    editingCropId = null;
    document.getElementById('editCropModal').classList.add('hidden');
    document.getElementById('editCropForm').reset();
}

// ===== Handle Edit Crop Form Submission =====
function handleEditCropForm(e) {
    e.preventDefault();
    
    if (editingCropId === null) return;
    
    const crops = getCrops();
    const cropIndex = crops.findIndex(c => c.id === editingCropId);
    
    if (cropIndex === -1) return;
    
    const fieldId = document.getElementById('editCropLocation').value;
    const fields = getFields();
    const fieldName = fieldId && fields[fieldId] ? fields[fieldId].name : '';
    
    const updatedCrop = {
        id: editingCropId,
        name: document.getElementById('editCropName').value,
        variety: document.getElementById('editCropVariety').value,
        location: fieldName,
        fieldId: fieldId,
        plantDate: document.getElementById('editCropPlantDate').value,
        harvestDate: document.getElementById('editCropHarvestDate').value,
        quantity: parseInt(document.getElementById('editCropQuantity').value),
        status: document.getElementById('editCropStatus').value,
        soil: document.getElementById('editCropSoilCondition').value,
        water: document.getElementById('editCropWaterStatus').value
    };
    
    // Send to backend API if available
    if (APIClient && APIClient.isAvailable) {
        APIClient.updateCrop(editingCropId.toString(), {
            cropName: updatedCrop.name,
            cropVariety: updatedCrop.variety,
            cropLocation: updatedCrop.location,
            fieldId: fieldId,
            cropPlantDate: updatedCrop.plantDate,
            cropHarvestDate: updatedCrop.harvestDate,
            cropQuantity: updatedCrop.quantity,
            cropStatus: updatedCrop.status,
            cropSoilCondition: updatedCrop.soil,
            cropWaterStatus: updatedCrop.water
        }).catch(error => console.error('Failed to update crop in API:', error));
    }
    
    crops[cropIndex] = updatedCrop;
    
    saveCrops(crops);
    closeEditModal();
    renderCropsTable();
}

// ===== Handle Add Crop Form Submission =====
function handleAddCropForm(e) {
    e.preventDefault();
    
    const crops = getCrops();
    const fieldId = document.getElementById('cropLocation').value;
    const fields = getFields();
    const fieldName = fieldId && fields[fieldId] ? fields[fieldId].name : '';
    
    const newCrop = {
        id: Math.max(...crops.map(c => c.id), 0) + 1,
        name: document.getElementById('cropName').value,
        variety: document.getElementById('cropVariety').value,
        location: fieldName,
        fieldId: fieldId,
        plantDate: document.getElementById('cropPlantDate').value,
        harvestDate: document.getElementById('cropHarvestDate').value,
        quantity: parseInt(document.getElementById('cropQuantity').value),
        status: 'Germinating',
        soil: 'Excellent',
        water: 'Adequate'
    };
    
    // Send to backend API if available
    if (APIClient && APIClient.isAvailable) {
        APIClient.addCrop({
            id: newCrop.id.toString(),
            cropName: newCrop.name,
            cropVariety: newCrop.variety,
            cropLocation: newCrop.location,
            fieldId: fieldId,
            cropPlantDate: newCrop.plantDate,
            cropHarvestDate: newCrop.harvestDate,
            cropQuantity: newCrop.quantity,
            cropStatus: newCrop.status,
            cropSoilCondition: newCrop.soil,
            cropWaterStatus: newCrop.water
        }).catch(error => console.error('Failed to save crop to API:', error));
    }
    
    crops.push(newCrop);
    saveCrops(crops);
    
    // Reset form
    document.getElementById('addCropForm').reset();
    renderCropsTable();
}

// ===== Handle Search =====
function handleSearch(searchTerm) {
    const crops = getCrops();
    const filtered = crops.filter(crop => 
        crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.variety.toLowerCase().includes(searchTerm.toLowerCase()) ||
        crop.location.toLowerCase().includes(searchTerm.toLowerCase())
    );
    renderCropsTable(filtered);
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
    if (e.key === CROPS_STORAGE_KEY) {
        renderCropsTable();
    }
});

// ===== Initialize on Load =====
document.addEventListener('DOMContentLoaded', function() {
    renderCropsTable();
    updateSortButtonUI();
    populateFieldDropdowns();
    
    // Set up form submission
    const addCropForm = document.getElementById('addCropForm');
    if (addCropForm) {
        addCropForm.addEventListener('submit', handleAddCropForm);
    }
    
    // Set up edit modal
    const editCropForm = document.getElementById('editCropForm');
    if (editCropForm) {
        editCropForm.addEventListener('submit', handleEditCropForm);
    }
    
    const closeEditModal_btn = document.getElementById('closeEditModal');
    if (closeEditModal_btn) {
        closeEditModal_btn.addEventListener('click', closeEditModal);
    }
    
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', closeEditModal);
    }
    
    // Close modal when clicking outside
    const editCropModal = document.getElementById('editCropModal');
    if (editCropModal) {
        editCropModal.addEventListener('click', function(e) {
            if (e.target === editCropModal) {
                closeEditModal();
            }
        });
    }
    
    // Set up sort buttons
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const field = this.dataset.sort;
            handleSortClick(field);
        });
    });
    
    // Set up search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            handleSearch(e.target.value);
        });
    }
});

// ===== Listen for Field Updates =====
window.addEventListener('storage', function(e) {
    if (e.key === 'verdant_fields') {
        populateFieldDropdowns();
    }
});
