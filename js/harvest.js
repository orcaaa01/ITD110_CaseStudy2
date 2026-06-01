// ===== Harvest Page - harvest.js =====

// ===== Format Date for Display =====
function formatDateDisplay(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ===== Get All Crops =====
function getAllCrops() {
    const stored = localStorage.getItem('verdant_crops');
    if (!stored) return [];
    
    const crops = JSON.parse(stored);
    return Array.isArray(crops) ? crops : Object.values(crops);
}

// ===== Get Harvested Crops =====
function getHarvestedCrops() {
    return getAllCrops().filter(c => c.status === 'Harvested');
}

// ===== Get Active Crops (Not Harvested) =====
function getActiveCrops() {
    return getAllCrops().filter(c => c.status !== 'Harvested');
}

// ===== Calculate Ripeness Percentage =====
function calculateRipeness(plantDate, harvestDate) {
    const today = new Date();
    const plant = new Date(plantDate + 'T00:00:00');
    const harvest = new Date(harvestDate + 'T00:00:00');
    
    const totalDays = Math.floor((harvest - plant) / (1000 * 60 * 60 * 24));
    const elapsedDays = Math.floor((today - plant) / (1000 * 60 * 60 * 24));
    
    let percentage = Math.min((elapsedDays / totalDays) * 100, 100);
    percentage = Math.max(percentage, 0);
    
    return Math.round(percentage);
}

// ===== Get Gradient Color Based on Ripeness =====
function getGradientColor(percentage) {
    if (percentage < 25) {
        return 'from-orange-300 to-orange-500';
    } else if (percentage < 50) {
        return 'from-yellow-300 to-yellow-500';
    } else if (percentage < 75) {
        return 'from-yellow-400 to-green-400';
    } else {
        return 'from-yellow-400 to-green-500';
    }
}

// ===== Get Ripeness Description =====
function getRipenessDescription(percentage, status) {
    if (status === 'Ready to Harvest') {
        return 'Ready to harvest';
    } else if (percentage >= 75) {
        return 'Nearly ready';
    } else if (percentage >= 50) {
        return 'Maturing well';
    } else if (percentage >= 25) {
        return 'In progress';
    } else {
        return 'Early stage';
    }
}

// ===== Calculate Average Ripeness =====
function calculateAverageRipeness() {
    const activeCrops = getActiveCrops();
    
    const avgPercentageEl = document.getElementById('avgRipenessPercentage');
    const avgStatusEl = document.getElementById('avgRipenessStatus');
    
    if (!avgPercentageEl || !avgStatusEl) return;
    
    if (activeCrops.length === 0) {
        avgPercentageEl.textContent = '-';
        avgStatusEl.textContent = 'No active crops';
        return;
    }
    
    const ripenesses = activeCrops.map(crop => calculateRipeness(crop.plantDate, crop.harvestDate));
    const average = Math.round(ripenesses.reduce((a, b) => a + b, 0) / ripenesses.length);
    
    let statusText = '';
    if (average >= 75) {
        statusText = 'Ready for harvest';
    } else if (average >= 50) {
        statusText = 'Maturing well';
    } else if (average >= 25) {
        statusText = 'In progress';
    } else {
        statusText = 'Early stage';
    }
    
    avgPercentageEl.textContent = average + '%';
    avgStatusEl.textContent = statusText;
}

// ===== Render Ripeness Monitor =====
function renderRipenessMonitor() {
    const container = document.getElementById('ripenessMonitorContainer');
    if (!container) return;
    
    const activeCrops = getActiveCrops();
    
    if (activeCrops.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-400 text-xs">No active crops</p>';
        return;
    }
    
    container.innerHTML = activeCrops.map(crop => {
        const percentage = calculateRipeness(crop.plantDate, crop.harvestDate);
        const gradient = getGradientColor(percentage);
        const description = getRipenessDescription(percentage, crop.status);
        
        return `
            <div>
                <p class="text-xs font-bold mb-2">${crop.name}</p>
                <div class="w-full bg-gray-100 h-3 rounded overflow-hidden">
                    <div class="bg-gradient-to-r ${gradient} h-3 w-[${percentage}%] rounded"></div>
                </div>
                <p class="text-[10px] text-gray-400 mt-1">${percentage}% - ${description}</p>
            </div>
        `;
    }).join('');
    
    calculateAverageRipeness();
}

// ===== Render Harvest Table =====
function renderHarvestTable() {
    const tbody = document.getElementById('harvestTableBody');
    if (!tbody) return;
    
    const harvestedCrops = getHarvestedCrops();
    
    if (harvestedCrops.length === 0) {
        tbody.innerHTML = '<tr><td class="p-6 text-center text-gray-400 colspan-4">No harvested crops yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = harvestedCrops.map(crop => `
        <tr class="hover:bg-verdant-light/50 transition">
            <td class="p-6">
                <p class="font-bold">${crop.name}</p>
                <p class="text-gray-400 text-[10px]">${crop.location}</p>
            </td>
            <td class="p-6">${formatDateDisplay(crop.harvestDate)}</td>
            <td class="p-6 font-bold">${crop.quantity.toLocaleString()}</td>
            <td class="p-6"><span class="bg-green-100 text-green-700 px-2 py-1 rounded text-[10px] font-bold">Premium</span></td>
        </tr>
    `).join('');
}

window.addEventListener('storage', function(e) {
    if (e.key === 'verdant_preferences') {
        const newPrefs = e.newValue ? JSON.parse(e.newValue) : {};
        if (newPrefs.dark_mode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }
    if (e.key === 'verdant_crops') {
        renderHarvestTable();
        renderRipenessMonitor();
        calculateAverageRipeness();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    // Preferences are loaded and applied
    renderHarvestTable();
    renderRipenessMonitor();
    calculateAverageRipeness();
});
