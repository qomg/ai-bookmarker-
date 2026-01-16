const express = require('express');
const router = express.Router();

/**
 * POST /api/search
 * Search bookmarks with filters
 */
router.post('/', (req, res) => {
  try {
    const { bookmarks, query, filters = {} } = req.body;

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks array is required',
          status: 400
        }
      });
    }

    let results = [...bookmarks];

    // Apply search query
    if (query && typeof query === 'string' && query.trim()) {
      const searchTerms = query.toLowerCase().trim().split(/\s+/);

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

    // Apply filters
    if (filters.category) {
      results = results.filter(b => b.category === filters.category);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter(b =>
        b.tags && b.tags.some(tag => filters.tags.includes(tag))
      );
    }

    if (filters.dateAddedFrom) {
      const fromDate = new Date(filters.dateAddedFrom);
      results = results.filter(b => {
        const addedDate = new Date(b.dateAdded);
        return addedDate >= fromDate;
      });
    }

    if (filters.dateAddedTo) {
      const toDate = new Date(filters.dateAddedTo);
      results = results.filter(b => {
        const addedDate = new Date(b.dateAdded);
        return addedDate <= toDate;
      });
    }

    if (filters.lastAccessedFrom) {
      const fromDate = new Date(filters.lastAccessedFrom);
      results = results.filter(b => {
        const accessedDate = new Date(b.lastAccessed);
        return accessedDate >= fromDate;
      });
    }

    if (filters.lastAccessedTo) {
      const toDate = new Date(filters.lastAccessedTo);
      results = results.filter(b => {
        const accessedDate = new Date(b.lastAccessed);
        return accessedDate <= toDate;
      });
    }

    // Sorting
    let sortBy = filters.sortBy || 'dateAdded';
    let sortOrder = filters.sortOrder || 'desc';

    results.sort((a, b) => {
      let comparison = 0;

      if (sortBy === 'title') {
        comparison = (a.title || '').localeCompare(b.title || '');
      } else if (sortBy === 'category') {
        comparison = (a.category || '').localeCompare(b.category || '');
      } else if (sortBy === 'lastAccessed') {
        comparison = new Date(a.lastAccessed || 0) - new Date(b.lastAccessed || 0);
      } else {
        // Default to dateAdded
        comparison = new Date(a.dateAdded || 0) - new Date(b.dateAdded || 0);
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedResults = results.slice(startIndex, endIndex);
    const totalPages = Math.ceil(results.length / limit);

    res.json({
      success: true,
      count: paginatedResults.length,
      total: results.length,
      page,
      totalPages,
      hasMore: page < totalPages,
      bookmarks: paginatedResults
    });
  } catch (error) {
    console.error('Error in search route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to search bookmarks',
        status: 500
      }
    });
  }
});

/**
 * GET /api/search/stats
 * Get search statistics and metadata
 */
router.get('/stats', (req, res) => {
  try {
    const { bookmarks } = req.query;

    if (!bookmarks) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks data is required',
          status: 400
        }
      });
    }

    const parsedBookmarks = JSON.parse(bookmarks);

    // Calculate statistics
    const stats = {
      total: parsedBookmarks.length,
      categories: {},
      tags: {},
      recentlyAdded: 0,
      recentlyAccessed: 0,
      neverAccessed: 0
    };

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    parsedBookmarks.forEach(bookmark => {
      // Count categories
      if (bookmark.category) {
        stats.categories[bookmark.category] = (stats.categories[bookmark.category] || 0) + 1;
      }

      // Count tags
      if (bookmark.tags) {
        bookmark.tags.forEach(tag => {
          stats.tags[tag] = (stats.tags[tag] || 0) + 1;
        });
      }

      // Check recent additions
      if (bookmark.dateAdded) {
        const addedDate = new Date(bookmark.dateAdded);
        if (addedDate >= sevenDaysAgo) {
          stats.recentlyAdded++;
        }
      }

      // Check recent access
      if (bookmark.lastAccessed) {
        const accessedDate = new Date(bookmark.lastAccessed);
        if (accessedDate >= sevenDaysAgo) {
          stats.recentlyAccessed++;
        }
      } else {
        stats.neverAccessed++;
      }
    });

    // Sort categories and tags by count
    stats.categories = Object.entries(stats.categories)
      .sort((a, b) => b[1] - a[1])
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

    stats.tags = Object.entries(stats.tags)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error in search stats route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to get search stats',
        status: 500
      }
    });
  }
});

module.exports = router;
