const express = require('express');
const router = express.Router();
const deepseekService = require('../services/deepseekService');

/**
 * POST /api/suggestions
 * Get content suggestions based on user's bookmarks
 */
router.post('/', async (req, res) => {
  try {
    const { bookmarks, limit = 5 } = req.body;

    if (!bookmarks || !Array.isArray(bookmarks)) {
      return res.status(400).json({
        error: {
          message: 'Bookmarks array is required',
          status: 400
        }
      });
    }

    if (bookmarks.length === 0) {
      return res.json({
        success: true,
        suggestions: [],
        message: 'No bookmarks available for suggestions'
      });
    }

    const suggestions = await deepseekService.suggestContent(bookmarks);

    // Apply limit if specified
    const limitedSuggestions = limit > 0 ? suggestions.slice(0, limit) : suggestions;

    res.json({
      success: true,
      count: limitedSuggestions.length,
      suggestions: limitedSuggestions
    });
  } catch (error) {
    console.error('Error in suggestions route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to generate suggestions',
        status: 500
      }
    });
  }
});

/**
 * GET /api/suggestions/categories
 * Get available categories from user's bookmarks
 */
router.get('/categories', async (req, res) => {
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
    const categories = [...new Set(parsedBookmarks
      .filter(b => b.category)
      .map(b => b.category)
    )];

    res.json({
      success: true,
      categories: categories.sort()
    });
  } catch (error) {
    console.error('Error in categories route:', error);
    res.status(500).json({
      error: {
        message: error.message || 'Failed to get categories',
        status: 500
      }
    });
  }
});

module.exports = router;
