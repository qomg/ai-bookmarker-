// Options Page JavaScript

// DOM Elements
const elements = {
  apiBaseUrl: document.getElementById('apiBaseUrl'),
  apiKey: document.getElementById('apiKey'),
  testConnectionBtn: document.getElementById('testConnectionBtn'),
  connectionStatus: document.getElementById('connectionStatus'),
  archiveThreshold: document.getElementById('archiveThreshold'),
  autoArchive: document.getElementById('autoArchive'),
  autoCategorize: document.getElementById('autoCategorize'),
  categorizationModel: document.getElementById('categorizationModel'),
  temperature: document.getElementById('temperature'),
  temperatureValue: document.getElementById('temperatureValue'),
  itemsPerPage: document.getElementById('itemsPerPage'),
  showFavicons: document.getElementById('showFavicons'),
  showDescriptions: document.getElementById('showDescriptions'),
  totalBookmarks: document.getElementById('totalBookmarks'),
  categorizedBookmarks: document.getElementById('categorizedBookmarks'),
  archivedBookmarks: document.getElementById('archivedBookmarks'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  clearCacheBtn: document.getElementById('clearCacheBtn'),
  saveBtn: document.getElementById('saveBtn'),
  resetBtn: document.getElementById('resetBtn'),
  toast: document.getElementById('toast')
};

// Default Settings
const defaultSettings = {
  apiBaseUrl: 'http://localhost:3000/api',
  apiKey: '',
  archiveThreshold: 180,
  autoArchive: false,
  autoCategorize: false,
  categorizationModel: 'deepseek-chat',
  temperature: 0.3,
  itemsPerPage: 10,
  showFavicons: true,
  showDescriptions: true
};

// Current Settings
let currentSettings = { ...defaultSettings };

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadBookmarkStats();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  elements.testConnectionBtn.addEventListener('click', testConnection);
  elements.temperature.addEventListener('input', handleTemperatureChange);
  elements.saveBtn.addEventListener('click', saveSettings);
  elements.resetBtn.addEventListener('click', resetSettings);
  elements.exportBtn.addEventListener('click', exportBookmarks);
  elements.importBtn.addEventListener('click', () => elements.importFile.click());
  elements.importFile.addEventListener('change', importBookmarks);
  elements.clearCacheBtn.addEventListener('click', clearCache);
}

// Load Settings
async function loadSettings() {
  try {
    const response = await sendMessage({ action: 'getSettings' });

    if (response.success) {
      currentSettings = { ...defaultSettings, ...response.settings };
      populateSettings();
    }
  } catch (error) {
    console.error('Error loading settings:', error);
    showToast('Failed to load settings', 'error');
  }
}

// Populate Settings Form
function populateSettings() {
  elements.apiBaseUrl.value = currentSettings.apiBaseUrl || '';
  elements.apiKey.value = currentSettings.apiKey || '';
  elements.archiveThreshold.value = currentSettings.archiveThreshold || 180;
  elements.autoArchive.checked = currentSettings.autoArchive || false;
  elements.autoCategorize.checked = currentSettings.autoCategorize || false;
  elements.categorizationModel.value = currentSettings.categorizationModel || 'deepseek-chat';
  elements.temperature.value = currentSettings.temperature || 0.3;
  elements.temperatureValue.textContent = currentSettings.temperature || 0.3;
  elements.itemsPerPage.value = currentSettings.itemsPerPage || 10;
  elements.showFavicons.checked = currentSettings.showFavicons !== false;
  elements.showDescriptions.checked = currentSettings.showDescriptions !== false;
}

// Save Settings
async function saveSettings() {
  const settings = {
    apiBaseUrl: elements.apiBaseUrl.value.trim(),
    apiKey: elements.apiKey.value.trim(),
    archiveThreshold: parseInt(elements.archiveThreshold.value) || 180,
    autoArchive: elements.autoArchive.checked,
    autoCategorize: elements.autoCategorize.checked,
    categorizationModel: elements.categorizationModel.value,
    temperature: parseFloat(elements.temperature.value),
    itemsPerPage: parseInt(elements.itemsPerPage.value) || 10,
    showFavicons: elements.showFavicons.checked,
    showDescriptions: elements.showDescriptions.checked
  };

  try {
    const response = await sendMessage({
      action: 'saveSettings',
      settings
    });

    if (response.success) {
      currentSettings = { ...currentSettings, ...settings };
      showToast('Settings saved successfully', 'success');
    } else {
      throw new Error(response.error || 'Failed to save settings');
    }
  } catch (error) {
    console.error('Error saving settings:', error);
    showToast(error.message || 'Failed to save settings', 'error');
  }
}

// Reset Settings
async function resetSettings() {
  if (!confirm('Are you sure you want to reset all settings to defaults?')) {
    return;
  }

  try {
    const response = await sendMessage({
      action: 'saveSettings',
      settings: defaultSettings
    });

    if (response.success) {
      currentSettings = { ...defaultSettings };
      populateSettings();
      showToast('Settings reset to defaults', 'success');
    } else {
      throw new Error(response.error || 'Failed to reset settings');
    }
  } catch (error) {
    console.error('Error resetting settings:', error);
    showToast(error.message || 'Failed to reset settings', 'error');
  }
}

// Test Connection
async function testConnection() {
  const apiBaseUrl = elements.apiBaseUrl.value.trim();

  if (!apiBaseUrl) {
    showToast('Please enter an API URL', 'error');
    return;
  }

  elements.testConnectionBtn.disabled = true;
  elements.testConnectionBtn.textContent = 'Testing...';
  showConnectionStatus('loading', 'Testing connection...');

  try {
    // Test health endpoint
    const healthUrl = apiBaseUrl.replace('/api', '') + '/health';
    const response = await fetch(healthUrl);

    if (response.ok) {
      const data = await response.json();
      showConnectionStatus('success', 'Connection successful! Backend is running.');
    } else {
      throw new Error(`Server returned ${response.status}`);
    }
  } catch (error) {
    console.error('Connection test failed:', error);
    showConnectionStatus('error', 'Connection failed. Make sure the backend server is running.');
  } finally {
    elements.testConnectionBtn.disabled = false;
    elements.testConnectionBtn.textContent = 'Test Connection';

    setTimeout(() => {
      elements.connectionStatus.style.display = 'none';
    }, 5000);
  }
}

// Show Connection Status
function showConnectionStatus(status, message) {
  elements.connectionStatus.className = `status ${status}`;
  elements.connectionStatus.textContent = message;
  elements.connectionStatus.style.display = 'block';
}

// Handle Temperature Change
function handleTemperatureChange(event) {
  elements.temperatureValue.textContent = event.target.value;
}

// Load Bookmark Stats
async function loadBookmarkStats() {
  try {
    const response = await sendMessage({ action: 'getBookmarks' });

    if (response.success) {
      const bookmarks = response.bookmarks;

      elements.totalBookmarks.textContent = bookmarks.length;
      elements.categorizedBookmarks.textContent = bookmarks.filter(b => b.category).length;
      elements.archivedBookmarks.textContent = bookmarks.filter(b => b.category === 'Archived').length;
    }
  } catch (error) {
    console.error('Error loading bookmark stats:', error);
  }
}

// Export Bookmarks
async function exportBookmarks() {
  try {
    const response = await sendMessage({ action: 'getBookmarks' });

    if (response.success) {
      const data = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        bookmarks: response.bookmarks,
        settings: currentSettings
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-bookmarker-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('Bookmarks exported successfully', 'success');
    }
  } catch (error) {
    console.error('Error exporting bookmarks:', error);
    showToast('Failed to export bookmarks', 'error');
  }
}

// Import Bookmarks
async function importBookmarks(event) {
  const file = event.target.files[0];

  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data.bookmarks || !Array.isArray(data.bookmarks)) {
      throw new Error('Invalid file format');
    }

    if (!confirm(`Import ${data.bookmarks.length} bookmarks? This will merge with existing bookmarks.`)) {
      return;
    }

    const response = await sendMessage({
      action: 'updateBookmarks',
      bookmarks: data.bookmarks
    });

    if (response.success) {
      await loadBookmarkStats();
      showToast('Bookmarks imported successfully', 'success');
    } else {
      throw new Error(response.error || 'Failed to import bookmarks');
    }
  } catch (error) {
    console.error('Error importing bookmarks:', error);
    showToast(error.message || 'Failed to import bookmarks', 'error');
  } finally {
    elements.importFile.value = '';
  }
}

// Clear Cache
async function clearCache() {
  if (!confirm('Are you sure you want to clear all cached data? This will not delete your bookmarks.')) {
    return;
  }

  try {
    await chrome.storage.local.clear();
    showToast('Cache cleared successfully', 'success');

    // Reload page to refresh stats
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } catch (error) {
    console.error('Error clearing cache:', error);
    showToast('Failed to clear cache', 'error');
  }
}

// Send Message to Background Script
async function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });
}

// Show Toast
function showToast(message, type = 'info') {
  elements.toast.textContent = message;
  elements.toast.className = `toast ${type}`;
  elements.toast.style.display = 'block';

  setTimeout(() => {
    elements.toast.style.display = 'none';
  }, 3000);
}
