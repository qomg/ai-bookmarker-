const express = require('express');
const router = express.Router();
const deepseekService = require('../services/deepseekService');

/**
 * POST /api/archive/analyze
 * Analyze bookmarks for archiving recommendations
 */
router.post('/analyze', async (req, res) => {
  try {
    const { bookmarks, daysThreshold = 180 } = req.body;

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks array is required',
          status: 400
        }
      });
    }

    const currentDate = new Date();
    const recommendations = [];

    // Filter bookmarks that meet the age threshold
    const candidates = bookmarks.filter(bookmark => {
      if (!bookmark.lastAccessed) return false;

      const lastAccessed = new Date(bookmark.lastAccessed);
      const daysSinceAccess = Math.floor((currentDate - lastAccessed) / (1000 * 60 * 60 * 24));

      return daysSinceAccess >= daysThreshold;
    });

    // Analyze each candidate
    for (const bookmark of candidates) {
      const lastAccessed = new Date(bookmark.lastAccessed);
      const daysSinceAccess = Math.floor((currentDate - lastAccessed) / (1000 * 60 * 60 * 24));

      const analysis = await deepseekService.analyzeForArchive({
        ...bookmark,
        daysSinceAccess
      }, daysThreshold);

      recommendations.push({
        id: bookmark.id,
        title: bookmark.title,
        url: bookmark.url,
        lastAccessed: bookmark.lastAccessed,
        daysSinceAccess,
        ...analysis
      });
    }

    // Separate into should archive and review needed
    const toArchive = recommendations.filter(r => r.shouldArchive);
    const toReview = recommendations.filter(r => !r.shouldArchive);

    res.json({
      success: true,
      totalCandidates: candidates.length,
      toArchive: toArchive.length,
      toReview: toReview.length,
      recommendations: {
        toArchive,
        toReview
      }
    });
  } catch (error) {
    console.error('Error in archive analyze route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to analyze bookmarks for archiving',
        status: 500
      }
    });
  }
});

/**
 * POST /api/archive/quick
 * Quick archive based on simple rules without AI
 */
router.post('/quick', async (req, res) => {
  try {
    const { bookmarks, daysThreshold = 180 } = req.body;

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks array is required',
          status: 400
        }
      });
    }

    const currentDate = new Date();
    const toArchive = [];

    bookmarks.forEach(bookmark => {
      if (!bookmark.lastAccessed) {
        // Bookmarks with no lastAccessed date are considered old
        toArchive.push(bookmark);
        return;
      }

      const lastAccessed = new Date(bookmark.lastAccessed);
      const daysSinceAccess = Math.floor((currentDate - lastAccessed) / (1000 * 60 * 60 * 24));

      if (daysSinceAccess >= daysThreshold) {
        toArchive.push({
          ...bookmark,
          daysSinceAccess
        });
      }
    });

    res.json({
      success: true,
      totalBookmarks: bookmarks.length,
      toArchive: toArchive.length,
      bookmarksToArchive: toArchive
    });
  } catch (error) {
    console.error('Error in quick archive route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to process quick archive',
        status: 500
      }
    });
  }
});

module.exports = router;
