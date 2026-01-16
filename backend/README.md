# AI Bookmark Organizer - Backend Server

This is the backend server for the AI-Powered Bookmark Organizer browser extension. It provides AI-powered categorization, content suggestions, and archiving recommendations using DeepSeek.

## Features

- **Bookmark Categorization**: AI-powered automatic categorization and tagging of bookmarks
- **Content Suggestions**: Get personalized content recommendations based on your bookmarks
- **Archive Analysis**: Analyze bookmarks to identify old or unused ones for archiving
- **Search and Filter**: Advanced search capabilities with multiple filters
- **RESTful API**: Clean and well-documented API endpoints

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- DeepSeek API key (Get one from https://platform.deepseek.com/)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Edit the `.env` file and add your DeepSeek API key:
```env
PORT=3000
DEEPSEEK_API_KEY=your_actual_api_key_here
DEEPSEEK_API_URL=https://api.deepseek.com/v1
MAX_REQUESTS_PER_MINUTE=60
```

## Running the Server

### Development Mode
```bash
npm run dev
```

This will start the server with hot-reloading using nodemon.

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Health Check
```
GET /health
```

### Categorization
```
POST /api/categorize
Content-Type: application/json

{
  "bookmarks": [
    {
      "title": "Example Bookmark",
      "url": "https://example.com",
      "description": "Optional description"
    }
  ]
}
```

### Single Bookmark Categorization
```
POST /api/categorize/single
Content-Type: application/json

{
  "bookmark": {
    "title": "Example Bookmark",
    "url": "https://example.com"
  }
}
```

### Content Suggestions
```
POST /api/suggestions
Content-Type: application/json

{
  "bookmarks": [...],
  "limit": 5
}
```

### Get Categories
```
GET /api/suggestions/categories?bookmarks=[...]
```

### Archive Analysis
```
POST /api/archive/analyze
Content-Type: application/json

{
  "bookmarks": [...],
  "daysThreshold": 180
}
```

### Quick Archive (without AI)
```
POST /api/archive/quick
Content-Type: application/json

{
  "bookmarks": [...],
  "daysThreshold": 180
}
```

### Search Bookmarks
```
POST /api/search
Content-Type: application/json

{
  "bookmarks": [...],
  "query": "search term",
  "filters": {
    "category": "Technology",
    "sortBy": "dateAdded",
    "sortOrder": "desc",
    "page": 1,
    "limit": 20
  }
}
```

### Search Statistics
```
GET /api/search/stats?bookmarks=[...]
```

## Project Structure

```
backend/
├── server.js                 # Main Express server
├── package.json             # Dependencies and scripts
├── .env.example             # Environment variables template
├── .env                     # Your environment variables (not in git)
├── routes/
│   ├── categorize.js        # Categorization endpoints
│   ├── suggestions.js       # Content suggestions endpoints
│   ├── archive.js           # Archive analysis endpoints
│   └── search.js            # Search endpoints
└── services/
    └── deepseekService.js   # DeepSeek API integration
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `DEEPSEEK_API_KEY` | Your DeepSeek API key | Required |
| `DEEPSEEK_API_URL` | DeepSeek API base URL | https://api.deepseek.com/v1 |
| `MAX_REQUESTS_PER_MINUTE` | Rate limit per minute | 60 |

## Error Handling

All API responses follow a consistent format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "error": {
    "message": "Error description",
    "status": 400
  }
}
```

## Rate Limiting

The backend implements rate limiting to prevent API abuse. The default limit is 60 requests per minute per IP address.

## Security Considerations

1. Never commit `.env` file to version control
2. Keep your DeepSeek API key secure
3. Use environment-specific configurations
4. Implement proper CORS policies
5. Add authentication for production deployments

## Development

### Adding New Endpoints

1. Create a new route file in `routes/`
2. Implement the endpoint logic
3. Register the route in `server.js`

Example:
```javascript
// routes/newFeature.js
const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Your logic here
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({
      error: {
        message: error.message,
        status: 500
      }
    });
  }
});

module.exports = router;

// In server.js
const newFeatureRouter = require('./routes/newFeature');
app.use('/api/newfeature', newFeatureRouter);
```

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use
- Verify Node.js is installed correctly
- Check if all dependencies are installed

### API errors
- Verify your DeepSeek API key is correct
- Check your internet connection
- Verify DeepSeek API is operational

### Connection refused
- Ensure the server is running
- Check firewall settings
- Verify the correct port is being used

## Production Deployment

For production deployment, consider:

1. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name "ai-bookmarker-api"
```

2. Set up a reverse proxy (nginx/Apache)
3. Enable HTTPS
4. Implement proper authentication
5. Set up monitoring and logging
6. Use a production-grade database if needed

## License

MIT

## Support

For issues or questions, please open an issue on the main repository.
