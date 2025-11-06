// ========== INITIALIZATION ==========
const sidebar = document.getElementById("sidebar");
const html = document.documentElement;

// Navigation elements
const btnAnalysis = document.getElementById("btnAnalysis");
const btnActivity = document.getElementById("btnActivity");
const btnUsers = document.getElementById("btnUsers");
const btnCleanup = document.getElementById("btnCleanup");
const btnUserManagement = document.getElementById("btnUserManagement");
const btnRolePermission = document.getElementById("btnRolePermission");
const btnScript = document.getElementById("btnScript");
const btnSettings = document.getElementById("btnSettings");

const sectionAnalysis = document.getElementById("sectionAnalysis");
const sectionActivity = document.getElementById("sectionActivity");
const sectionUsers = document.getElementById("sectionUsers");
const sectionCleanup = document.getElementById("sectionCleanup");
const sectionUserManagement = document.getElementById("sectionUserManagement");
const sectionRolePermission = document.getElementById("sectionRolePermission");
const sectionScript = document.getElementById("sectionScript");
const sectionSettings = document.getElementById("sectionSettings");

// Chart variable
let exceedChart;

// ========== SIDEBAR TOGGLE ==========
document.getElementById("brandToggle").onclick = () => {
  sidebar.classList.toggle("collapsed");
};

// Admin dropdown toggle
const adminToggle = document.getElementById("adminToggle");
const adminDropdown = document.getElementById("adminDropdown");
adminToggle.onclick = () => {
  adminDropdown.classList.toggle("show");
};

// ========== NAVIGATION ==========
function showSection(section, button) {
  // Hide all sections
  [sectionAnalysis, sectionActivity, sectionUsers, sectionCleanup, 
   sectionUserManagement, sectionRolePermission, sectionScript, sectionSettings].forEach(s => 
    s.classList.add("hidden")
  );
  
  // Remove active from all buttons
  [btnAnalysis, btnActivity, btnUsers, btnCleanup, 
   btnUserManagement, btnRolePermission, btnScript, btnSettings].forEach(b => 
    b.classList.remove("active")
  );
  
  section.classList.remove("hidden");
  button.classList.add("active");
}

btnAnalysis.onclick = () => {
  showSection(sectionAnalysis, btnAnalysis);
};

btnActivity.onclick = () => {
  showSection(sectionActivity, btnActivity);
  loadAdminLogs();
};

btnUsers.onclick = () => {
  showSection(sectionUsers, btnUsers);
};

btnCleanup.onclick = () => {
  showSection(sectionCleanup, btnCleanup);
  populateCleanupSection();
};

btnUserManagement.onclick = () => {
  showSection(sectionUserManagement, btnUserManagement);
};

btnRolePermission.onclick = () => {
  showSection(sectionRolePermission, btnRolePermission);
};

btnScript.onclick = () => {
  showSection(sectionScript, btnScript);
  loadScripts();
};

btnSettings.onclick = () => {
  showSection(sectionSettings, btnSettings);
};

// ========== DARK MODE ==========
const darkModeToggle = document.getElementById('darkModeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateThemeButton(currentTheme);

darkModeToggle.onclick = () => {
  const theme = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  updateThemeButton(theme);
  updateChartTheme(theme);
};

function updateThemeButton(theme) {
  if (theme === 'dark') {
    themeIcon.className = 'bi bi-sun-fill';
    themeText.textContent = 'Light Mode';
  } else {
    themeIcon.className = 'bi bi-moon-stars-fill';
    themeText.textContent = 'Dark Mode';
  }
}

function updateChartTheme(theme) {
  if (exceedChart) {
    const textColor = theme === 'dark' ? '#f1f5f9' : '#14202b';
    const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    
    exceedChart.options.scales.y.grid.color = gridColor;
    exceedChart.options.scales.x.grid.color = gridColor;
    exceedChart.options.scales.y.ticks.color = textColor;
    exceedChart.options.scales.x.ticks.color = textColor;
    exceedChart.update();
  }
}

// ========== ADMIN LOGS SYSTEM ==========
function addAdminLog(actionType, targetUser, details, result = 'Success') {
  const logs = JSON.parse(localStorage.getItem('adminLogs') || '[]');
  const log = {
    timestamp: new Date().toISOString(),
    admin: 'RJ Doroteo',
    actionType: actionType,
    targetUser: targetUser,
    details: details,
    result: result
  };
  logs.unshift(log);
  
  // Keep only last 100 logs
  if (logs.length > 100) logs.pop();
  localStorage.setItem('adminLogs', JSON.stringify(logs));
}

function loadAdminLogs() {
  const logs = JSON.parse(localStorage.getItem('adminLogs') || '[]');
  const logsBody = document.getElementById('adminLogsBody');
  const logFilter = document.getElementById('logFilter').value;
  const searchTerm = document.getElementById('searchLog').value.toLowerCase();
  
  logsBody.innerHTML = '';
  
  const filteredLogs = logs.filter(log => {
    const matchesFilter = logFilter === 'all' || log.actionType === logFilter;
    const matchesSearch = searchTerm === '' || 
      log.targetUser.toLowerCase().includes(searchTerm) ||
      log.details.toLowerCase().includes(searchTerm);
    return matchesFilter && matchesSearch;
  });
  
  if (filteredLogs.length === 0) {
    logsBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #94a3b8;">No logs found</td></tr>';
    return;
  }
  
  filteredLogs.forEach(log => {
    const row = logsBody.insertRow();
    const date = new Date(log.timestamp);
    const formattedDate = date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const logTypeClass = log.actionType === 'cleanup' ? 'log-cleanup' : 
                        log.actionType === 'sync' ? 'log-sync' : 'log-threshold';
    const resultClass = log.result === 'Success' ? 'result-success' : 
                       log.result === 'Pending' ? 'result-pending' : 'result-error';
    
    row.innerHTML = `
      <td>${formattedDate}</td>
      <td>${log.admin}</td>
      <td><span class="log-type ${logTypeClass}">${log.actionType}</span></td>
      <td>${log.targetUser}</td>
      <td>${log.details}</td>
      <td><span class="result-badge ${resultClass}">${log.result}</span></td>
    `;
  });
}

// Log filter and search
document.getElementById('logFilter').addEventListener('change', loadAdminLogs);
document.getElementById('searchLog').addEventListener('input', loadAdminLogs);

// Clear logs button
document.getElementById('clearLogsBtn').addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all admin logs?')) {
    localStorage.removeItem('adminLogs');
    loadAdminLogs();
    alert('All logs have been cleared.');
  }
});

// Export logs button
document.getElementById('exportLogsBtn').addEventListener('click', () => {
  const logs = JSON.parse(localStorage.getItem('adminLogs') || '[]');
  if (logs.length === 0) {
    alert('No logs to export.');
    return;
  }
  
  const dataStr = JSON.stringify(logs, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  const exportFileDefaultName = `admin_logs_${new Date().toISOString().split('T')[0]}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
});

// ========== SCRIPT MANAGEMENT SYSTEM ==========
const scriptModal = document.getElementById('scriptModal');
const addScriptBtn = document.getElementById('addScriptBtn');
const closeScriptModal = document.getElementById('closeScriptModal');
const cancelScriptBtn = document.getElementById('cancelScriptBtn');
const scriptForm = document.getElementById('scriptForm');
const scriptModalTitle = document.getElementById('scriptModalTitle');

// Open modal for new script
addScriptBtn.addEventListener('click', () => {
  scriptModalTitle.textContent = 'Add New Script';
  scriptForm.reset();
  document.getElementById('scriptId').value = '';
  scriptModal.classList.add('show');
});

// Close modal
closeScriptModal.addEventListener('click', () => {
  scriptModal.classList.remove('show');
});

cancelScriptBtn.addEventListener('click', () => {
  scriptModal.classList.remove('show');
});

// Close modal on outside click
window.addEventListener('click', (e) => {
  if (e.target === scriptModal) {
    scriptModal.classList.remove('show');
  }
});

// Save script
scriptForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const scriptId = document.getElementById('scriptId').value;
  const scriptName = document.getElementById('scriptName').value.trim();
  const scriptContent = document.getElementById('scriptContent').value.trim();
  
  if (!scriptName || !scriptContent) {
    alert('Please fill in all required fields.');
    return;
  }
  
  const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
  const timestamp = new Date().toISOString();
  
  if (scriptId) {
    // Update existing script
    const index = scripts.findIndex(s => s.id === scriptId);
    if (index !== -1) {
      scripts[index].scriptName = scriptName;
      scripts[index].scriptContent = scriptContent;
      scripts[index].updatedAt = timestamp;
      scripts[index].updatedBy = 'RJ Doroteo';
    }
  } else {
    // Add new script
    const newScript = {
      id: 'script_' + Date.now(),
      createdBy: 'RJ Doroteo',
      scriptName: scriptName,
      scriptContent: scriptContent,
      createdAt: timestamp,
      updatedAt: timestamp,
      updatedBy: 'RJ Doroteo'
    };
    scripts.push(newScript);
  }
  
  localStorage.setItem('scripts', JSON.stringify(scripts));
  scriptModal.classList.remove('show');
  loadScripts();
  
  // Log the action
  addAdminLog('script', scriptName, scriptId ? 'Updated script' : 'Created new script', 'Success');
});

// Load and display scripts
function loadScripts() {
  const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
  const scriptTableBody = document.getElementById('scriptTableBody');
  const searchTerm = document.getElementById('searchScript').value.toLowerCase();
  
  scriptTableBody.innerHTML = '';
  
  const filteredScripts = scripts.filter(script => {
    return searchTerm === '' || 
      script.scriptName.toLowerCase().includes(searchTerm) ||
      script.scriptContent.toLowerCase().includes(searchTerm);
  });
  
  if (filteredScripts.length === 0) {
    scriptTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 40px; color: #94a3b8;">
          <i class="bi bi-code-square" style="font-size: 48px; display: block; margin-bottom: 16px; opacity: 0.5;"></i>
          <strong>${searchTerm ? 'No scripts found' : 'No Scripts Yet'}</strong><br>
          <small>${searchTerm ? 'Try a different search term' : 'Click "Add New Script" to create your first script'}</small>
        </td>
      </tr>
    `;
    return;
  }
  
  filteredScripts.forEach(script => {
    const row = scriptTableBody.insertRow();
    
    const createdDate = new Date(script.createdAt).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const updatedDate = new Date(script.updatedAt).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const truncatedContent = script.scriptContent.length > 50 
      ? script.scriptContent.substring(0, 50) + '...' 
      : script.scriptContent;
    
    row.innerHTML = `
      <td>${script.createdBy}</td>
      <td><strong>${script.scriptName}</strong></td>
      <td><code style="font-size: 11px; background: var(--muted-bg); padding: 4px 8px; border-radius: 4px; display: inline-block;">${truncatedContent}</code></td>
      <td>${createdDate}</td>
      <td>${updatedDate}</td>
      <td>${script.updatedBy}</td>
      <td>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-xs edit-script-btn" data-script-id="${script.id}">
            <i class="bi bi-pencil"></i> Edit
          </button>
          <button class="btn btn-danger btn-xs delete-script-btn" data-script-id="${script.id}">
            <i class="bi bi-trash"></i> Delete
          </button>
        </div>
      </td>
    `;
  });
  
  // Attach event listeners
  attachScriptEventListeners();
}

// Attach edit and delete event listeners
function attachScriptEventListeners() {
  document.querySelectorAll('.edit-script-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const scriptId = this.getAttribute('data-script-id');
      editScript(scriptId);
    });
  });
  
  document.querySelectorAll('.delete-script-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const scriptId = this.getAttribute('data-script-id');
      deleteScript(scriptId);
    });
  });
}

// Edit script
function editScript(scriptId) {
  const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
  const script = scripts.find(s => s.id === scriptId);
  
  if (script) {
    scriptModalTitle.textContent = 'Edit Script';
    document.getElementById('scriptId').value = script.id;
    document.getElementById('scriptName').value = script.scriptName;
    document.getElementById('scriptContent').value = script.scriptContent;
    scriptModal.classList.add('show');
  }
}

// Delete script
function deleteScript(scriptId) {
  const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
  const script = scripts.find(s => s.id === scriptId);
  
  if (script && confirm(`Are you sure you want to delete "${script.scriptName}"?`)) {
    const updatedScripts = scripts.filter(s => s.id !== scriptId);
    localStorage.setItem('scripts', JSON.stringify(updatedScripts));
    loadScripts();
    
    // Log the action
    addAdminLog('script', script.scriptName, 'Deleted script', 'Success');
  }
}

// Search scripts
document.getElementById('searchScript').addEventListener('input', loadScripts);

// ========== REGION TO COUNTRY MAPPING ==========
const regionToCountry = {
  'philippines': 'Philippines',
  'dubai': 'United Arab Emirates',
  'abudhabi': 'United Arab Emirates',
  'egypt': 'Egypt',
  'ksa': 'Saudi Arabia',
  'vietnam': 'Vietnam'
};

// ========== USER FILTERING ==========
const regionFilter = document.getElementById('regionFilter');
const searchUser = document.getElementById('searchUser');
const userTableBody = document.getElementById('userTableBody');

regionFilter.addEventListener('change', filterUsers);
searchUser.addEventListener('input', filterUsers);

function filterUsers() {
  const selectedRegion = regionFilter.value;
  const searchTerm = searchUser.value.toLowerCase();
  const rows = userTableBody.getElementsByTagName('tr');

  for (let row of rows) {
    const region = row.getAttribute('data-region');
    const text = row.textContent.toLowerCase();
    
    const matchesRegion = selectedRegion === 'all' || region === selectedRegion;
    const matchesSearch = searchTerm === '' || text.includes(searchTerm);
    
    if (matchesRegion && matchesSearch) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  }
  updateAnalytics();
}

// ========== ANALYTICS CALCULATION ==========
function updateAnalytics() {
  const rows = userTableBody.getElementsByTagName('tr');
  let total = 0;
  let active = 0;
  let exceeding = 0;
  let totalUsagePercent = 0;
  
  const regionStats = {
    'philippines': { total: 0, exceeding: 0 },
    'dubai': { total: 0, exceeding: 0 },
    'abudhabi': { total: 0, exceeding: 0 },
    'egypt': { total: 0, exceeding: 0 },
    'ksa': { total: 0, exceeding: 0 },
    'vietnam': { total: 0, exceeding: 0 }
  };

  for (let row of rows) {
    if (row.style.display === 'none') continue;
    
    total++;
    const region = row.getAttribute('data-region');
    const statusText = row.cells[0].textContent;
    const progressBar = row.querySelector('.progress-bar span');
    const usagePercent = parseInt(progressBar.style.width);
    
    totalUsagePercent += usagePercent;
    
    if (statusText.includes('Active')) {
      active++;
    }
    
    if (usagePercent >= 75) {
      exceeding++;
      regionStats[region].exceeding++;
    }
    
    regionStats[region].total++;
  }
  
  const avgUsage = total > 0 ? Math.round(totalUsagePercent / total) : 0;
  
  // Update metric cards
  document.getElementById('totalUsers').textContent = total;
  document.getElementById('activeUsers').textContent = active;
  document.getElementById('exceedingUsers').textContent = exceeding;
  document.getElementById('avgUsage').textContent = avgUsage + '%';
  
  // Update progress bars
  const totalProgress = (total / 25) * 100;
  const activeProgress = (active / 20) * 100;
  const exceedingProgress = total > 0 ? (exceeding / (total * 0.25)) * 100 : 0;
  
  document.getElementById('totalUsersProgress').style.width = Math.min(totalProgress, 100) + '%';
  document.getElementById('activeUsersProgress').style.width = Math.min(activeProgress, 100) + '%';
  document.getElementById('exceedingProgress').style.width = Math.min(exceedingProgress, 100) + '%';
  document.getElementById('avgProgress').style.width = Math.min(avgUsage, 100) + '%';
  
  updateRegionalTable(regionStats);
}

function updateRegionalTable(stats) {
  const regionTable = document.getElementById('regionTable').getElementsByTagName('tbody')[0];
  regionTable.innerHTML = '';
  
  const regionNames = {
    'philippines': 'Philippines',
    'dubai': 'Dubai, UAE',
    'abudhabi': 'Abu Dhabi, UAE',
    'egypt': 'Egypt',
    'ksa': 'KSA',
    'vietnam': 'Vietnam'
  };
  
  for (let region in stats) {
    if (stats[region].total > 0) {
      const row = regionTable.insertRow();
      row.innerHTML = `
        <td>${regionNames[region]}</td>
        <td>${stats[region].total}</td>
        <td>${stats[region].exceeding}</td>
      `;
    }
  }
}

// ========== CHART SETUP ==========
const chartData = {
  days: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    data: [8, 12, 10, 14, 11, 13, 12]
  },
  weeks: {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    data: [45, 52, 48, 50]
  },
  months: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    data: [42, 45, 48, 52, 55, 58, 54, 56, 60, 58, 62, 65]
  },
  years: {
    labels: ['2021', '2022', '2023', '2024', '2025'],
    data: [180, 220, 245, 280, 295]
  }
};

function initChart() {
  const ctx = document.getElementById('exceedChart').getContext('2d');
  const theme = html.getAttribute('data-theme');
  const textColor = theme === 'dark' ? '#f1f5f9' : '#14202b';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  
  exceedChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartData.days.labels,
      datasets: [{
        label: 'Users Exceeding Threshold',
        data: chartData.days.data,
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: '#ef4444',
        borderWidth: 2,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 2.5,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: gridColor
          },
          ticks: {
            color: textColor
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: textColor
          }
        }
      }
    }
  });
}

// Time filter buttons
document.querySelectorAll('.time-filter-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.time-filter-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    
    const period = this.getAttribute('data-period');
    exceedChart.data.labels = chartData[period].labels;
    exceedChart.data.datasets[0].data = chartData[period].data;
    exceedChart.update();
  });
});

// ========== CLEANUP SECTION ==========
function populateCleanupSection() {
  const rows = userTableBody.getElementsByTagName('tr');
  const cleanupBody = document.getElementById('cleanupTableBody');
  const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
  cleanupBody.innerHTML = '';
  
  let count = 0;
  
  for (let row of rows) {
    const progressBar = row.querySelector('.progress-bar span');
    const usagePercent = parseInt(progressBar.style.width);
    
    if (usagePercent >= 75) {
      count++;
      const statusCell = row.cells[0];
      const hostname = row.cells[1].textContent;
      const displayName = row.cells[2].textContent;
      const username = row.cells[3].textContent;
      const ip = row.cells[4].textContent;
      const region = row.getAttribute('data-region');
      const country = regionToCountry[region];
      const totalDisk = row.cells[6].textContent;
      const currentUsage = row.cells[7].textContent;
      const progressBarHtml = row.cells[8].innerHTML;
      
      // Generate random values for new columns
      const privateIP = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
      const publicIP = ip;
      const cpuUsage = (Math.random() * 60 + 20).toFixed(1);
      const memoryUsage = (Math.random() * 50 + 30).toFixed(1);
      
      // Generate random cache sizes
      const winCache = (Math.random() * 2 + 1).toFixed(1);
      const driveCache = (Math.random() * 2 + 1).toFixed(1);
      const revitCache = (Math.random() * 1 + 0.5).toFixed(1);
      const totalCache = (parseFloat(winCache) + parseFloat(driveCache) + parseFloat(revitCache)).toFixed(1);
      
      // Parse disk values for calculation
      const totalDiskGB = parseFloat(totalDisk.replace(/[^\d.]/g, ''));
      const currentUsageGB = parseFloat(currentUsage.replace(/[^\d.]/g, ''));
      
      const rowId = `cleanup-row-${count}`;
      const expandRowId = `expand-row-${count}`;
      
      // Main row
      const newRow = cleanupBody.insertRow();
      newRow.id = rowId;
      newRow.setAttribute('data-username', username);
      newRow.setAttribute('data-usage-percent', usagePercent);
      newRow.setAttribute('data-current-usage-gb', currentUsageGB);
      newRow.setAttribute('data-total-disk-gb', totalDiskGB);
      newRow.innerHTML = `
        <td>
          <button class="expand-btn" data-target="${expandRowId}">
            <i class="bi bi-chevron-right"></i>
          </button>
        </td>
        <td>${statusCell.innerHTML}</td>
        <td>${hostname}</td>
        <td>${displayName}</td>
        <td>${publicIP}<br><small style="color: #64748b;">${country}</small></td>
        <td><small style="color: #64748b;">Private:</small> ${privateIP}<br><small style="color: #64748b;">Public:</small> ${publicIP}</td>
        <td><strong style="color: ${cpuUsage > 70 ? '#ef4444' : cpuUsage > 50 ? '#f59e0b' : '#10b981'};">${cpuUsage}%</strong></td>
        <td><strong style="color: ${memoryUsage > 70 ? '#ef4444' : memoryUsage > 50 ? '#f59e0b' : '#10b981'};">${memoryUsage}%</strong></td>
        <td>${totalDisk}</td>
        <td class="current-usage-cell">${currentUsage}</td>
        <td class="threshold-cell">${progressBarHtml}</td>
      `;
      
      // Expandable row
      const expandRow = cleanupBody.insertRow();
      expandRow.id = expandRowId;
      expandRow.className = 'expandable-row';
      expandRow.innerHTML = `
        <td colspan="11">
          <div class="expandable-content">
            <h4 style="margin-bottom: 16px;">Cache Details & Actions</h4>
            <div class="cache-grid">
              <div class="cache-item">
                <div class="cache-item-header">
                  <input type="checkbox" class="cache-checkbox" data-username="${username}" data-cache-type="windows" data-cache-size="${winCache}">
                  <span class="cache-item-label">Windows Cache</span>
                </div>
                <div class="cache-item-size">${winCache} GB</div>
              </div>
              
              <div class="cache-item">
                <div class="cache-item-header">
                  <input type="checkbox" class="cache-checkbox" data-username="${username}" data-cache-type="drive" data-cache-size="${driveCache}">
                  <span class="cache-item-label">Google Drive Cache</span>
                </div>
                <div class="cache-item-size">${driveCache} GB</div>
              </div>
              
              <div class="cache-item">
                <div class="cache-item-header">
                  <input type="checkbox" class="cache-checkbox" data-username="${username}" data-cache-type="revit" data-cache-size="${revitCache}">
                  <span class="cache-item-label">Revit Cache</span>
                </div>
                <div class="cache-item-size">${revitCache} GB</div>
              </div>
              
              <div class="cache-item" style="background: var(--muted-bg);">
                <div class="cache-item-label" style="color: #64748b;">Total Cache</div>
                <div class="cache-item-size" style="font-size: 24px;">${totalCache} GB</div>
              </div>
            </div>
            
            <div class="expandable-actions">
              <div class="script-selector">
                <label>SELECT SCRIPT</label>
                <select class="form-select script-dropdown" data-username="${username}">
                  <option value="">-- Select a script --</option>
                  ${scripts.map(s => `<option value="${s.id}">${s.scriptName}</option>`).join('')}
                </select>
              </div>
              
              <button class="btn btn-primary clear-cache-btn" data-username="${username}">
                <i class="bi bi-trash"></i> Clear Selected Cache
              </button>
              
              <button class="btn btn-secondary run-script-btn" data-username="${username}">
                <i class="bi bi-play-circle"></i> Run Script
              </button>
            </div>
            
            <div class="result-cell" style="margin-top: 16px; padding: 12px; background: var(--card-bg); border-radius: 6px; border: 1px solid var(--border-color);">
              <strong style="color: #64748b; font-size: 12px;">STATUS:</strong> <span class="result-text">Ready</span>
            </div>
          </div>
        </td>
      `;
    }
  }
  
  document.getElementById('cleanupCount').textContent = `${count} users`;
  
  // Attach event listeners
  attachExpandButtons();
  attachCacheCheckboxListeners();
  attachClearCacheButtons();
  attachRunScriptButtons();
}

// Attach expand button listeners
function attachExpandButtons() {
  document.querySelectorAll('.expand-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const targetId = this.getAttribute('data-target');
      const targetRow = document.getElementById(targetId);
      
      if (targetRow.classList.contains('show')) {
        targetRow.classList.remove('show');
        this.classList.remove('expanded');
      } else {
        targetRow.classList.add('show');
        this.classList.add('expanded');
      }
    });
  });
}

// Attach run script button listeners
function attachRunScriptButtons() {
  document.querySelectorAll('.run-script-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const username = this.getAttribute('data-username');
      const row = document.querySelector(`#cleanupTableBody tr[data-username="${username}"]`);
      const expandRow = row.nextElementSibling;
      const scriptDropdown = expandRow.querySelector('.script-dropdown');
      const selectedScriptId = scriptDropdown.value;
      const resultText = expandRow.querySelector('.result-text');
      
      if (!selectedScriptId) {
        alert('Please select a script to run.');
        return;
      }
      
      const scripts = JSON.parse(localStorage.getItem('scripts') || '[]');
      const script = scripts.find(s => s.id === selectedScriptId);
      
      if (!script) {
        alert('Script not found.');
        return;
      }
      
      if (confirm(`Run script "${script.scriptName}" for ${username}?`)) {
        resultText.innerHTML = '<span class="result-badge result-pending">Running script...</span>';
        
        // Log the action
        addAdminLog('script', username, `Running script: ${script.scriptName}`, 'Pending');
        
        // Simulate script execution
        setTimeout(() => {
          resultText.innerHTML = '<span class="result-badge result-success">✓ Script executed successfully</span>';
          
          // Update log
          addAdminLog('script', username, `Executed script: ${script.scriptName}`, 'Success');
        }, 2000);
      }
    });
  });
}

// ========== CACHE CHECKBOX FUNCTIONALITY ==========
function attachCacheCheckboxListeners() {
  const cacheCheckboxes = document.querySelectorAll('.cache-checkbox');
  const bulkCleanupBtn = document.getElementById('bulkCleanupBtn');
  const selectedCount = document.getElementById('selectedCount');
  
  cacheCheckboxes.forEach(cb => {
    cb.addEventListener('change', updateCleanupButton);
  });
  
  function updateCleanupButton() {
    const checkedCount = Array.from(cacheCheckboxes).filter(cb => cb.checked && !cb.disabled).length;
    selectedCount.textContent = checkedCount;
    bulkCleanupBtn.disabled = checkedCount === 0;
  }
  
  // Bulk cleanup action
  bulkCleanupBtn.onclick = function() {
    const selectedCaches = [];
    
    cacheCheckboxes.forEach(cb => {
      if (cb.checked && !cb.disabled) {
        const username = cb.getAttribute('data-username');
        const cacheType = cb.getAttribute('data-cache-type');
        const cacheSize = parseFloat(cb.getAttribute('data-cache-size'));
        selectedCaches.push({ username, cacheType, cacheSize });
      }
    });
    
    if (selectedCaches.length > 0) {
      const cacheTypeNames = {
        'windows': 'Windows Cache',
        'drive': 'Google Drive Cache',
        'revit': 'Revit Cache'
      };
      
      let message = `You are about to clean the following:\n\n`;
      
      // Group by user
      const userGroups = {};
      selectedCaches.forEach(cache => {
        if (!userGroups[cache.username]) {
          userGroups[cache.username] = [];
        }
        userGroups[cache.username].push(`${cacheTypeNames[cache.cacheType]} (${cache.cacheSize} GB)`);
      });
      
      for (let username in userGroups) {
        message += `${username}:\n`;
        userGroups[username].forEach(type => {
          message += `  - ${type}\n`;
        });
        message += '\n';
      }
      
      if (confirm(message + 'Are you sure you want to proceed?')) {
        selectedCaches.forEach(cache => {
          executeCleanup(cache.username, cache.cacheType, cache.cacheSize);
        });
      }
    }
  };
}

// ========== INDIVIDUAL CLEAR CACHE BUTTONS ==========
function attachClearCacheButtons() {
  document.querySelectorAll('.clear-cache-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const username = this.getAttribute('data-username');
      const row = document.querySelector(`#cleanupTableBody tr[data-username="${username}"]`);
      const expandRow = row.nextElementSibling;
      const checkboxes = expandRow.querySelectorAll('.cache-checkbox:checked:not(:disabled)');
      
      if (checkboxes.length === 0) {
        alert('Please select at least one cache type to clean.');
        return;
      }
      
      const cacheTypeNames = {
        'windows': 'Windows Cache',
        'drive': 'Google Drive Cache',
        'revit': 'Revit Cache'
      };
      
      let message = `Clean selected caches for ${username}:\n\n`;
      checkboxes.forEach(cb => {
        const cacheType = cb.getAttribute('data-cache-type');
        const cacheSize = cb.getAttribute('data-cache-size');
        message += `- ${cacheTypeNames[cacheType]} (${cacheSize} GB)\n`;
      });
      
      if (confirm(message + '\nProceed with cleanup?')) {
        checkboxes.forEach(cb => {
          const cacheType = cb.getAttribute('data-cache-type');
          const cacheSize = parseFloat(cb.getAttribute('data-cache-size'));
          executeCleanup(username, cacheType, cacheSize);
        });
      }
    });
  });
}

// ========== EXECUTE CLEANUP ==========
function executeCleanup(username, cacheType, cacheSize) {
  const cacheTypeNames = {
    'windows': 'Windows Cache',
    'drive': 'Google Drive Cache',
    'revit': 'Revit Cache'
  };
  
  const row = document.querySelector(`#cleanupTableBody tr[data-username="${username}"]`);
  const expandRow = row.nextElementSibling;
  const resultText = expandRow.querySelector('.result-text');
  const checkbox = expandRow.querySelector(`.cache-checkbox[data-cache-type="${cacheType}"]`);
  
  // Show pending state
  resultText.innerHTML = '<span class="result-badge result-pending">Cleaning...</span>';
  row.classList.add('cleaning');
  
  // Log the action
  addAdminLog('cleanup', username, `Clearing ${cacheTypeNames[cacheType]} (${cacheSize} GB)`, 'Pending');
  
  // Simulate cleanup process
  setTimeout(() => {
    // Update current usage
    const currentUsageCell = row.querySelector('.current-usage-cell');
    const currentUsageGB = parseFloat(row.getAttribute('data-current-usage-gb'));
    const totalDiskGB = parseFloat(row.getAttribute('data-total-disk-gb'));
    const newUsageGB = Math.max(currentUsageGB - cacheSize, 0);
    const newUsagePercent = Math.round((newUsageGB / totalDiskGB) * 100);
    
    // Update display
    currentUsageCell.textContent = `${Math.round(newUsageGB)} GB`;
    row.setAttribute('data-current-usage-gb', newUsageGB);
    row.setAttribute('data-usage-percent', newUsagePercent);
    
    // Update threshold bar
    const thresholdCell = row.querySelector('.threshold-cell');
    const progressBar = thresholdCell.querySelector('.progress-bar');
    const progressSpan = progressBar.querySelector('span');
    progressSpan.style.width = `${newUsagePercent}%`;
    
    // Update progress bar class
    progressBar.className = 'progress-bar';
    if (newUsagePercent >= 85) {
      progressBar.classList.add('critical');
    } else if (newUsagePercent >= 75) {
      progressBar.classList.add('warning');
    } else {
      progressBar.classList.add('normal');
    }
    
    // Update cache item to show it's cleaned
    const cacheItem = checkbox.closest('.cache-item');
    cacheItem.style.opacity = '0.5';
    cacheItem.style.background = 'var(--muted-bg)';
    checkbox.checked = false;
    checkbox.disabled = true;
    
    // Update total cache display
    const cacheItems = expandRow.querySelectorAll('.cache-checkbox:not(:disabled)');
    let remainingCache = 0;
    cacheItems.forEach(cb => {
      remainingCache += parseFloat(cb.getAttribute('data-cache-size'));
    });
    
    const totalCacheItem = expandRow.querySelector('.cache-item:last-child .cache-item-size');
    totalCacheItem.textContent = remainingCache.toFixed(1) + ' GB';
    
    // Show success
    resultText.innerHTML = '<span class="result-badge result-success">✓ Cache cleared successfully</span>';
    row.classList.remove('cleaning');
    
    // Update log
    addAdminLog('cleanup', username, `Cleared ${cacheTypeNames[cacheType]} (${cacheSize} GB)`, 'Success');
    
    // Check if user should be removed from list (below 74%)
    if (newUsagePercent < 74) {
      setTimeout(() => {
        resultText.innerHTML = '<span class="result-badge result-success">✓ Below Threshold - Removing from list</span>';
        setTimeout(() => {
          row.style.transition = 'opacity 0.5s ease';
          row.style.opacity = '0';
          expandRow.style.opacity = '0';
          setTimeout(() => {
            row.remove();
            expandRow.remove();
            updateCleanupCount();
            updateAnalytics();
          }, 500);
        }, 1500);
      }, 1000);
    }
    
    updateCleanupButton();
    updateAnalytics();
  }, 2000);
}

function updateCleanupCount() {
  const cleanupBody = document.getElementById('cleanupTableBody');
  const rows = Array.from(cleanupBody.getElementsByTagName('tr')).filter(row => !row.classList.contains('expandable-row'));
  const count = rows.length;
  document.getElementById('cleanupCount').textContent = `${count} users`;
}

function updateCleanupButton() {
  const cacheCheckboxes = document.querySelectorAll('.cache-checkbox:not(:disabled)');
  const selectedCount = document.getElementById('selectedCount');
  const bulkCleanupBtn = document.getElementById('bulkCleanupBtn');
  const checkedCount = Array.from(cacheCheckboxes).filter(cb => cb.checked).length;
  selectedCount.textContent = checkedCount;
  bulkCleanupBtn.disabled = checkedCount === 0;
}

// ========== POPULATE COUNTRY COLUMN ==========
function populateCountryColumn() {
  const rows = userTableBody.getElementsByTagName('tr');
  for (let row of rows) {
    const region = row.getAttribute('data-region');
    const countryCell = row.querySelector('.country-cell');
    if (countryCell && regionToCountry[region]) {
      countryCell.textContent = regionToCountry[region];
    }
  }
}

// ========== SYNC FUNCTIONALITY ==========
const syncBtn = document.getElementById('syncBtn');
syncBtn.addEventListener('click', triggerSync);

function triggerSync() {
  const originalText = syncBtn.innerHTML;
  syncBtn.innerHTML = '<i class="bi bi-arrow-repeat"></i> Refreshing...';
  syncBtn.disabled = true;
  
  addAdminLog('sync', 'All Users', 'System-wide data synchronization', 'Success');
  
  setTimeout(() => {
    updateAnalytics();
    populateCountryColumn();
    document.getElementById('lastUpdated').textContent = 'just now';
    syncBtn.innerHTML = originalText;
    syncBtn.disabled = false;
  }, 1200);
}

// Auto refresh every 60 seconds
setInterval(() => {
  triggerSync();
}, 60000);

// ========== INITIALIZE ON LOAD ==========
window.onload = function() {
  populateCountryColumn();
  updateAnalytics();
  initChart();
  
  // Add initial log if none exists
  const logs = JSON.parse(localStorage.getItem('adminLogs') || '[]');
  if (logs.length === 0) {
    addAdminLog('sync', 'System', 'Dashboard initialized successfully', 'Success');
  }
};