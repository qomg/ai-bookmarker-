const express = require('express');
const router = express.Router();
const deepseekService = require('../services/deepseekService');

/**
 * POST /api/categorize
 * Categorize and tag bookmarks using AI
 */
router.post('/', async (req, res) => {
  try {
    const { bookmarks } = req.body;

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks array is required',
          status: 400
        }
      });
    }

    // Limit batch size to prevent overwhelming the API
    const batchSize = 20;
    const results = [];

    for (let i = 0; i < bookmarks.length; i += batchSize) {
      const batch = bookmarks.slice(i, i + batchSize);
      const categorizedBatch = await deepseekService.categorizeBookmarks(batch);
      results.push(...categorizedBatch);
    }

    res.json({
      success: true,
      count: results.length,
      bookmarks: results
    });
  } catch (error) {
    console.error('Error in categorize route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to categorize bookmarks',
        status: 500
      }
    });
  }
});

/**
 * POST /api/categorize/single
 * Categorize a single bookmark
 */
router.post('/single', async (req, res) => {
  try {
    const { bookmark } = req.body;

    if (!bookmark) {
      return res.status(400).json({
        error: {
          message: 'Bookmark object is required',
          status: 400
        }
      });
    }

    const result = await deepseekService.categorizeBookmarks([bookmark]);

    res.json({
      success: true,
      bookmark: result[0]
    });
  } catch (error) {
    console.error('Error in single categorize route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to categorize bookmark',
        status: 500
      }
    });
  }
});

module.exports = router;
