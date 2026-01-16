// Background Service Worker for AI Bookmark Organizer

// State
let bookmarkData = [];
let categories = new Set();
let archiveFolderId = null;
let userSettings = {
  archiveThreshold: 180, // days
  autoArchive: false,
  apiBaseUrl: 'http://localhost:3000/api'
};

// Initialize extension
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('AI Bookmark Organizer installed/updated:', details.reason);

  if (details.reason === 'install') {
    // Create archive folder on first install
    await createArchiveFolder();

    // Load initial bookmarks
    await loadAllBookmarks();

    // Save default settings
    await saveSettings(userSettings);

    console.log('Extension initialized successfully');
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Received message:', message.action);

  switch (message.action) {
    case 'getBookmarks':
      getBookmarks().then(sendResponse);
      return true; // Keep message channel open for async response

    case 'updateBookmarks':
      updateBookmarks(message.bookmarks).then(sendResponse);
      return true;

    case 'archiveBookmarks':
      archiveBookmarks(message.bookmarks).then(sendResponse);
      return true;

    case 'getSettings':
      getSettings().then(sendResponse);
      return true;

    case 'saveSettings':
      saveSettings(message.settings).then(sendResponse);
      return true;

    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});

// Get all bookmarks
async function getBookmarks() {
  try {
    const tree = await chrome.bookmarks.getTree();
    bookmarkData = await flattenBookmarks(tree[0].children);

    // Add metadata
    bookmarkData = bookmarkData.map(bookmark => ({
      id: bookmark.id,
      title: bookmark.title || bookmark.url,
      url: bookmark.url,
      dateAdded: new Date(bookmark.dateAdded).toISOString(),
      category: bookmark.category || null,
      tags: bookmark.tags || [],
      description: bookmark.description || '',
      lastAccessed: bookmark.lastAccessed || null
    }));

    return {
      success: true,
      bookmarks: bookmarkData
    };
  } catch (error) {
    console.error('Error getting bookmarks:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Flatten bookmark tree
async function flattenBookmarks(nodes, parentCategory = null) {
  let bookmarks = [];

  for (const node of nodes) {
    if (node.url) {
      // It's a bookmark
      bookmarks.push({
        id: node.id,
        title: node.title,
        url: node.url,
        dateAdded: node.dateAdded,
        lastAccessed: node.dateGroupModified || node.dateAdded,
        category: parentCategory,
        tags: node.tags || [],
        description: node.description || ''
      });
    } else if (node.children) {
      // It's a folder
      const category = node.title || parentCategory;
      const childBookmarks = await flattenBookmarks(node.children, category);
      bookmarks.push(...childBookmarks);
    }
  }

  return bookmarks;
}

// Update bookmarks with categories and tags
async function updateBookmarks(bookmarks) {
  try {
    for (const bookmark of bookmarks) {
      if (bookmark.category || (bookmark.tags && bookmark.tags.length > 0)) {
        await chrome.bookmarks.update(bookmark.id, {
          title: bookmark.title,
          category: bookmark.category,
          tags: bookmark.tags,
          description: bookmark.description
        });
      }
    }

    // Save metadata to storage
    await chrome.storage.local.set({
      bookmarkMetadata: bookmarks.reduce((acc, b) => {
        acc[b.id] = {
          category: b.category,
          tags: b.tags,
          description: b.description,
          lastUpdated: new Date().toISOString()
        };
        return acc;
      }, {})
    });

    return { success: true };
  } catch (error) {
    console.error('Error updating bookmarks:', error);
    return { success: false, error: error.message };
  }
}

// Archive bookmarks
async function archiveBookmarks(bookmarksToArchive) {
  try {
    // Ensure archive folder exists
    if (!archiveFolderId) {
      await createArchiveFolder();
    }

    // Move bookmarks to archive folder
    for (const bookmark of bookmarksToArchive) {
      await chrome.bookmarks.move(bookmark.id, { parentId: archiveFolderId });
    }

    // Update metadata
    const result = await chrome.storage.local.get('bookmarkMetadata');
    const metadata = result.bookmarkMetadata || {};

    bookmarksToArchive.forEach(bookmark => {
      if (metadata[bookmark.id]) {
        metadata[bookmark.id].archived = true;
        metadata[bookmark.id].archivedAt = new Date().toISOString();
      }
    });

    await chrome.storage.local.set({ bookmarkMetadata: metadata });

    return { success: true };
  } catch (error) {
    console.error('Error archiving bookmarks:', error);
    return { success: false, error: error.message };
  }
}

// Create archive folder
async function createArchiveFolder() {
  try {
    const searchResult = await chrome.bookmarks.search({ title: 'Archived Bookmarks' });
    const existingFolder = searchResult.find(item => !item.url);

    if (existingFolder) {
      archiveFolderId = existingFolder.id;
      console.log('Using existing archive folder:', archiveFolderId);
    } else {
      const tree = await chrome.bookmarks.getTree();
      const bookmarksBar = tree[0].children.find(node => node.id === '1'); // Bookmarks bar

      if (bookmarksBar) {
        const newFolder = await chrome.bookmarks.create({
          parentId: bookmarksBar.id,
          title: 'Archived Bookmarks'
        });
        archiveFolderId = newFolder.id;
        console.log('Created new archive folder:', archiveFolderId);
      }
    }
  } catch (error) {
    console.error('Error creating archive folder:', error);
  }
}

// Load all bookmarks on startup
async function loadAllBookmarks() {
  console.log('Loading bookmarks...');
  const result = await getBookmarks();
  if (result.success) {
    console.log(`Loaded ${result.bookmarks.length} bookmarks`);
  }
}

// Get settings
async function getSettings() {
  try {
    const result = await chrome.storage.local.get('userSettings');
    return {
      success: true,
      settings: result.userSettings || userSettings
    };
  } catch (error) {
    console.error('Error getting settings:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Save settings
async function saveSettings(settings) {
  try {
    userSettings = { ...userSettings, ...settings };
    await chrome.storage.local.set({ userSettings });
    return { success: true };
  } catch (error) {
    console.error('Error saving settings:', error);
    return { success: false, error: error.message };
  }
}

// Monitor bookmark changes
chrome.bookmarks.onCreated.addListener(async (id, bookmark) => {
  console.log('Bookmark created:', bookmark);
  if (bookmark.url) {
    // Auto-categorize if enabled
    const settings = await getSettings();
    if (settings.settings?.autoCategorize) {
      console.log('Auto-categorizing new bookmark...');
      // Logic to categorize new bookmark
    }
  }
});

chrome.bookmarks.onMoved.addListener(async (id, moveInfo) => {
  console.log('Bookmark moved:', id, moveInfo);
});

chrome.bookmarks.onRemoved.addListener(async (id, removeInfo) => {
  console.log('Bookmark removed:', id);
  // Clean up metadata
  const result = await chrome.storage.local.get('bookmarkMetadata');
  const metadata = result.bookmarkMetadata || {};

  if (metadata[id]) {
    delete metadata[id];
    await chrome.storage.local.set({ bookmarkMetadata: metadata });
  }
});

// Periodic sync with backend (every 30 minutes)
setInterval(async () => {
  console.log('Periodic sync with backend...');
  await loadAllBookmarks();
}, 30 * 60 * 1000);

// Listen for tab updates to track bookmark usage
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && tab.url.startsWith('http')) {
      // Check if this URL is bookmarked
      const bookmarks = await chrome.bookmarks.search({ url: tab.url });
      if (bookmarks.length > 0) {
        // Update last accessed time
        const metadataResult = await chrome.storage.local.get('bookmarkMetadata');
        const metadata = metadataResult.bookmarkMetadata || {};

        bookmarks.forEach(bookmark => {
          if (metadata[bookmark.id]) {
            metadata[bookmark.id].lastAccessed = new Date().toISOString();
          }
        });

        await chrome.storage.local.set({ bookmarkMetadata: metadata });
      }
    }
  } catch (error) {
    console.error('Error tracking bookmark usage:', error);
  }
});

console.log('AI Bookmark Organizer background script loaded');
