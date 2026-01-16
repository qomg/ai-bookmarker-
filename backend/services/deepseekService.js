const axios = require('axios');

class DeepseekService {
  constructor() {
    this.apiKey = process.env.DEEPSEEK_API_KEY;
    this.apiURL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1';
    this.client = axios.create({
      baseURL: this.apiURL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      }
    });
  }

  /**
   * Categorize and tag bookmarks using deepseek AI
   * @param {Array} bookmarks - Array of bookmark objects {title, url, description}
   * @returns {Promise<Array>} - Array of categorized and tagged bookmarks
   */
  async categorizeBookmarks(bookmarks) {
    if (!bookmarks || bookmarks.length === 0) {
      return [];
    }

    const bookmarkData = bookmarks.map(b => ({
      title: b.title || '',
      url: b.url || '',
      description: b.description || ''
    }));

    const prompt = this.buildCategorizationPrompt(bookmarkData);

    try {
      const response = await this.client.post('/chat/completions', {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are an intelligent bookmark categorization assistant. Analyze bookmarks and assign appropriate categories and tags. Return results in JSON format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(response.data.choices[0].message.content);
      return this.mergeCategories(bookmarks, result.categories);
    } catch (error) {
      console.error('Error categorizing bookmarks:', error.response?.data || error.message);
      throw new Error('Failed to categorize bookmarks');
    }
  }

  /**
   * Suggest related content based on bookmarks
   * @param {Array} bookmarks - Array of user's bookmarks
   * @returns {Promise<Array>} - Array of content suggestions
   */
  async suggestContent(bookmarks) {
    if (!bookmarks || bookmarks.length === 0) {
      return [];
    }

    const recentBookmarks = bookmarks.slice(0, 10);
    const prompt = this.buildSuggestionPrompt(recentBookmarks);

    try {
      const response = await this.client.post('/chat/completions', {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are a content recommendation assistant. Analyze bookmarks and suggest related topics, articles, and resources. Return results in JSON format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(response.data.choices[0].message.content);
      return result.suggestions || [];
    } catch (error) {
      console.error('Error generating suggestions:', error.response?.data || error.message);
      throw new Error('Failed to generate suggestions');
    }
  }

  /**
   * Analyze bookmark for archiving recommendation
   * @param {Object} bookmark - Bookmark object with metadata
   * @param {number} daysThreshold - Days since last access threshold
   * @returns {Promise<Object>} - Archive recommendation
   */
  async analyzeForArchive(bookmark, daysThreshold = 180) {
    const prompt = `Analyze this bookmark for archiving:
    Title: ${bookmark.title || 'Untitled'}
    URL: ${bookmark.url || ''}
    Last accessed: ${bookmark.lastAccessed || 'Unknown'}
    Days since last access: ${bookmark.daysSinceAccess || 0}

    Threshold for archiving: ${daysThreshold} days

    Provide a JSON response with:
    {
      "shouldArchive": boolean,
      "confidence": number (0-1),
      "reason": string
    }`;

    try {
      const response = await this.client.post('/chat/completions', {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are an archive recommendation assistant. Determine if a bookmark should be archived based on usage patterns and importance. Return results in JSON format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' }
      });

      const result = JSON.parse(response.data.choices[0].message.content);
      return result;
    } catch (error) {
      console.error('Error analyzing bookmark:', error.response?.data || error.message);
      return {
        shouldArchive: false,
        confidence: 0,
        reason: 'Analysis failed'
      };
    }
  }

  /**
   * Build prompt for categorization
   * @private
   */
  buildCategorizationPrompt(bookmarks) {
    return `Categorize and tag these bookmarks. For each bookmark, provide:
1. A primary category (e.g., Technology, Science, Business, Entertainment, Education, Health, Finance, Sports, Art, News)
2. 2-5 relevant tags
3. A brief description if missing

Bookmarks:
${JSON.stringify(bookmarks, null, 2)}

Return JSON in this format:
{
  "categories": [
    {
      "index": 0,
      "category": "Category Name",
      "tags": ["tag1", "tag2", "tag3"],
      "description": "Generated description"
    }
  ]
}`;
  }

  /**
   * Build prompt for suggestions
   * @private
   */
  buildSuggestionPrompt(bookmarks) {
    return `Based on these bookmarks, suggest 5-8 related topics, article types, or resources that might interest the user:

${bookmarks.map((b, i) => `${i + 1}. ${b.title || 'Untitled'} - ${b.category || 'Uncategorized'}`).join('\n')}

Return JSON in this format:
{
  "suggestions": [
    {
      "type": "topic" | "article" | "resource",
      "title": "Suggestion title",
      "description": "Why this is relevant",
      "priority": "high" | "medium" | "low"
    }
  ]
}`;
  }

  /**
   * Merge AI-generated categories with original bookmarks
   * @private
   */
  mergeCategories(originalBookmarks, categories) {
    return originalBookmarks.map((bookmark, index) => {
      const categoryData = categories.find(c => c.index === index);
      if (categoryData) {
        return {
          ...bookmark,
          category: categoryData.category || bookmark.category,
          tags: categoryData.tags || bookmark.tags || [],
          description: categoryData.description || bookmark.description
        };
      }
      return bookmark;
    });
  }
}

module.exports = new DeepseekService();
