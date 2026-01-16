// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// State Management
let state = {
  bookmarks: [],
  filteredBookmarks: [],
  categories: new Set(),
  currentPage: 1,
  itemsPerPage: 10,
  filters: {
    query: '',
    category: '',
    sortBy: 'dateAdded'
  },
  loading: false
};

// DOM Elements
const elements = {
  loading: document.getElementById('loading'),
  content: document.getElementById('content'),
  error: document.getElementById('error'),
  errorMessage: document.getElementById('errorMessage'),
  retryBtn: document.getElementById('retryBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  categorizeAllBtn: document.getElementById('categorizeAllBtn'),
  suggestionsBtn: document.getElementById('suggestionsBtn'),
  archiveBtn: document.getElementById('archiveBtn'),
  searchInput: document.getElementById('searchInput'),
  filterBtn: document.getElementById('filterBtn'),
  filterPanel: document.getElementById('filterPanel'),
  categoryFilter: document.getElementById('categoryFilter'),
  sortBy: document.getElementById('sortBy'),
  suggestionsPanel: document.getElementById('suggestionsPanel'),
  suggestionsList: document.getElementById('suggestionsList'),
  bookmarksList: document.getElementById('bookmarksList'),
  bookmarkCount: document.getElementById('bookmarkCount'),
  pagination: document.getElementById('pagination'),
  prevPage: document.getElementById('prevPage'),
  nextPage: document.getElementById('nextPage'),
  pageInfo: document.getElementById('pageInfo'),
  settingsBtn: document.getElementById('settingsBtn')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadBookmarks();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  elements.refreshBtn.addEventListener('click', loadBookmarks);
  elements.retryBtn.addEventListener('click', loadBookmarks);
  elements.categorizeAllBtn.addEventListener('click', categorizeAllBookmarks);
  elements.suggestionsBtn.addEventListener('click', getSuggestions);
  elements.archiveBtn.addEventListener('click', analyzeArchive);
  elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
  elements.filterBtn.addEventListener('click', toggleFilterPanel);
  elements.categoryFilter.addEventListener('change', handleFilter);
  elements.sortBy.addEventListener('change', handleFilter);
  elements.prevPage.addEventListener('click', () => changePage(-1));
  elements.nextPage.addEventListener('click', () => changePage(1));
  elements.settingsBtn.addEventListener('click', openSettings);
}

// Load Bookmarks
async function loadBookmarks() {
  showLoading();
  try {
    const response = await sendMessage({ action: 'getBookmarks' });

    if (response.success) {
      state.bookmarks = response.bookmarks;
      state.categories = new Set(
        state.bookmarks
          .filter(b => b.category)
          .map(b => b.category)
      );

      updateFilteredBookmarks();
      renderBookmarks();
      hideLoading();
    } else {
      throw new Error(response.error || 'Failed to load bookmarks');
    }
  } catch (error) {
    console.error('Error loading bookmarks:', error);
    showError(error.message);
  }
}

// Categorize All Bookmarks
async function categorizeAllBookmarks() {
  if (state.loading) return;

  const uncategorized = state.bookmarks.filter(b => !b.category || !b.tags || b.tags.length === 0);

  if (uncategorized.length === 0) {
    showToast('All bookmarks are already categorized', 'info');
    return;
  }

  if (!confirm(`Categorize ${uncategorized.length} uncategorized bookmarks?`)) {
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/categorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookmarks: uncategorized })
    });

    const data = await response.json();

    if (data.success) {
      // Update bookmarks with categories and tags
      data.bookmarks.forEach(updated => {
        const index = state.bookmarks.findIndex(b => b.id === updated.id);
        if (index !== -1) {
          state.bookmarks[index] = {
            ...state.bookmarks[index],
            category: updated.category,
            tags: updated.tags,
            description: updated.description
          };
        }
      });

      // Save to browser
      await sendMessage({
        action: 'updateBookmarks',
        bookmarks: state.bookmarks
      });

      // Refresh categories
      state.categories = new Set(
        state.bookmarks
          .filter(b => b.category)
          .map(b => b.category)
      );

      updateCategoryFilter();
      updateFilteredBookmarks();
      renderBookmarks();

      showToast(`Successfully categorized ${data.count} bookmarks`, 'success');
    } else {
      throw new Error(data.error?.message || 'Failed to categorize bookmarks');
    }
  } catch (error) {
    console.error('Error categorizing bookmarks:', error);
    showToast(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

// Get Content Suggestions
async function getSuggestions() {
  if (state.loading) return;

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookmarks: state.bookmarks, limit: 5 })
    });

    const data = await response.json();

    if (data.success) {
      elements.suggestionsPanel.style.display = 'block';
      renderSuggestions(data.suggestions);
      showToast('Suggestions generated successfully', 'success');
    } else {
      throw new Error(data.error?.message || 'Failed to get suggestions');
    }
  } catch (error) {
    console.error('Error getting suggestions:', error);
    showToast(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

// Analyze Archive
async function analyzeArchive() {
  if (state.loading) return;

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/archive/quick`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bookmarks: state.bookmarks,
        daysThreshold: 180
      })
    });

    const data = await response.json();

    if (data.success) {
      const message = `Found ${data.toArchive} bookmarks to archive (out of ${data.totalBookmarks} total)`;

      if (data.toArchive > 0) {
        if (confirm(`${message}\n\nWould you like to move them to an archive folder?`)) {
          await archiveBookmarks(data.bookmarksToArchive);
        }
      } else {
        showToast('No bookmarks need archiving', 'info');
      }
    } else {
      throw new Error(data.error?.message || 'Failed to analyze archive');
    }
  } catch (error) {
    console.error('Error analyzing archive:', error);
    showToast(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

// Archive Bookmarks
async function archiveBookmarks(bookmarksToArchive) {
  try {
    const response = await sendMessage({
      action: 'archiveBookmarks',
      bookmarks: bookmarksToArchive
    });

    if (response.success) {
      await loadBookmarks();
      showToast(`Archived ${bookmarksToArchive.length} bookmarks`, 'success');
    } else {
      throw new Error(response.error || 'Failed to archive bookmarks');
    }
  } catch (error) {
    console.error('Error archiving bookmarks:', error);
    showToast(error.message, 'error');
  }
}

// Search Handler
function handleSearch(event) {
  state.filters.query = event.target.value;
  state.currentPage = 1;
  updateFilteredBookmarks();
  renderBookmarks();
}

// Filter Handler
function handleFilter() {
  state.filters.category = elements.categoryFilter.value;
  state.filters.sortBy = elements.sortBy.value;
  state.currentPage = 1;
  updateFilteredBookmarks();
  renderBookmarks();
}

// Toggle Filter Panel
function toggleFilterPanel() {
  elements.filterPanel.style.display =
    elements.filterPanel.style.display === 'none' ? 'block' : 'none';
}

// Update Filtered Bookmarks
function updateFilteredBookmarks() {
  let results = [...state.bookmarks];

  // Apply search query
  if (state.filters.query.trim()) {
    const searchTerms = state.filters.query.toLowerCase().split(/\s+/);
    results = results.filter(bookmark => {
      const searchableText = [
        bookmark.title || '',
        bookmark.url || '',
        bookmark.description || '',
        ...(bookmark.tags || []).join(' '),
        bookmark.category || ''
      ].join(' ').toLowerCase();

      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  // Apply category filter
  if (state.filters.category) {
    results = results.filter(b => b.category === state.filters.category);
  }

  // Sort
  results.sort((a, b) => {
    let comparison = 0;

    switch (state.filters.sortBy) {
      case 'title':
        comparison = (a.title || '').localeCompare(b.title || '');
        break;
      case 'category':
        comparison = (a.category || '').localeCompare(b.category || '');
        break;
      case 'lastAccessed':
        comparison = new Date(a.lastAccessed || 0) - new Date(b.lastAccessed || 0);
        break;
      default:
        comparison = new Date(a.dateAdded || 0) - new Date(b.dateAdded || 0);
    }

    return -comparison; // Descending order
  });

  state.filteredBookmarks = results;
}

// Render Bookmarks
function renderBookmarks() {
  elements.bookmarkCount.textContent = `${state.filteredBookmarks.length} bookmarks`;
  elements.categoryFilter.innerHTML = '<option value="">All Categories</option>';

  state.categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    elements.categoryFilter.appendChild(option);
  });

  elements.categoryFilter.value = state.filters.category;

  if (state.filteredBookmarks.length === 0) {
    elements.bookmarksList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>
        <h3>No bookmarks found</h3>
        <p>Try adjusting your filters or search terms</p>
      </div>
    `;
    renderPagination(0);
    return;
  }

  // Pagination
  const startIndex = (state.currentPage - 1) * state.itemsPerPage;
  const endIndex = startIndex + state.itemsPerPage;
  const paginatedBookmarks = state.filteredBookmarks.slice(startIndex, endIndex);

  elements.bookmarksList.innerHTML = paginatedBookmarks.map(bookmark => renderBookmark(bookmark)).join('');
  renderPagination(state.filteredBookmarks.length);
}

// Render Single Bookmark
function renderBookmark(bookmark) {
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=32`;

  const categoryHtml = bookmark.category
    ? `<span class="category">${escapeHtml(bookmark.category)}</span>`
    : '';

  const tagsHtml = bookmark.tags && bookmark.tags.length > 0
    ? `<div class="tags">
        ${bookmark.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
       </div>`
    : '';

  return `
    <div class="bookmark-item" data-id="${bookmark.id}">
      <div class="header">
        <img src="${faviconUrl}" class="favicon" alt="" />
        <div class="info">
          <a href="${escapeHtml(bookmark.url)}" class="title" target="_blank">${escapeHtml(bookmark.title)}</a>
          <span class="url">${escapeHtml(bookmark.url)}</span>
        </div>
        <div class="actions">
          <button class="action-icon" onclick="categorizeSingle('${bookmark.id}')" title="Categorize with AI">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
          </button>
        </div>
      </div>
      <div class="meta">
        ${categoryHtml}
        ${tagsHtml}
      </div>
    </div>
  `;
}

// Categorize Single Bookmark
async function categorizeSingle(bookmarkId) {
  const bookmark = state.bookmarks.find(b => b.id === bookmarkId);
  if (!bookmark) return;

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE_URL}/categorize/single`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookmark })
    });

    const data = await response.json();

    if (data.success) {
      const index = state.bookmarks.findIndex(b => b.id === bookmarkId);
      if (index !== -1) {
        state.bookmarks[index] = {
          ...state.bookmarks[index],
          category: data.bookmark.category,
          tags: data.bookmark.tags,
          description: data.bookmark.description
        };

        state.categories.add(data.bookmark.category);

        await sendMessage({
          action: 'updateBookmarks',
          bookmarks: state.bookmarks
        });

        updateFilteredBookmarks();
        renderBookmarks();

        showToast('Bookmark categorized successfully', 'success');
      }
    } else {
      throw new Error(data.error?.message || 'Failed to categorize bookmark');
    }
  } catch (error) {
    console.error('Error categorizing bookmark:', error);
    showToast(error.message, 'error');
  } finally {
    setLoading(false);
  }
}

// Render Suggestions
function renderSuggestions(suggestions) {
  if (!suggestions || suggestions.length === 0) {
    elements.suggestionsList.innerHTML = '<p>No suggestions available</p>';
    return;
  }

  elements.suggestionsList.innerHTML = suggestions.map(suggestion => `
    <div class="suggestion-item ${suggestion.priority}">
      <div class="title">${escapeHtml(suggestion.title)}</div>
      <div class="description">${escapeHtml(suggestion.description)}</div>
    </div>
  `).join('');
}

// Render Pagination
function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / state.itemsPerPage);

  elements.prevPage.disabled = state.currentPage <= 1;
  elements.nextPage.disabled = state.currentPage >= totalPages;

  elements.pageInfo.textContent = totalPages > 0
    ? `Page ${state.currentPage} of ${totalPages}`
    : 'Page 1 of 1';

  elements.pagination.style.display = totalPages > 1 ? 'flex' : 'none';
}

// Change Page
function changePage(direction) {
  const totalPages = Math.ceil(state.filteredBookmarks.length / state.itemsPerPage);
  const newPage = state.currentPage + direction;

  if (newPage >= 1 && newPage <= totalPages) {
    state.currentPage = newPage;
    renderBookmarks();
  }
}

// Update Category Filter
function updateCategoryFilter() {
  elements.categoryFilter.innerHTML = '<option value="">All Categories</option>';

  state.categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    elements.categoryFilter.appendChild(option);
  });

  elements.categoryFilter.value = state.filters.category;
}

// Open Settings
function openSettings() {
  chrome.runtime.openOptionsPage();
}

// Show/Hide Loading
function showLoading() {
  elements.loading.style.display = 'flex';
  elements.content.style.display = 'none';
  elements.error.style.display = 'none';
}

function hideLoading() {
  elements.loading.style.display = 'none';
  elements.content.style.display = 'flex';
  elements.error.style.display = 'none';
}

function setLoading(loading) {
  state.loading = loading;

  if (loading) {
    elements.categorizeAllBtn.disabled = true;
    elements.suggestionsBtn.disabled = true;
    elements.archiveBtn.disabled = true;
  } else {
    elements.categorizeAllBtn.disabled = false;
    elements.suggestionsBtn.disabled = false;
    elements.archiveBtn.disabled = false;
  }
}

// Show Error
function showError(message) {
  elements.loading.style.display = 'none';
  elements.content.style.display = 'none';
  elements.error.style.display = 'flex';
  elements.errorMessage.textContent = message;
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

// Debounce Function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Show Toast
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;

  const container = document.createElement('div');
  container.className = 'toast-container';
  container.appendChild(toast);

  document.body.appendChild(container);

  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => {
      container.remove();
    }, 300);
  }, 3000);
}
