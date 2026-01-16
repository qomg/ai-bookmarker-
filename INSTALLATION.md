# AI-Powered Bookmark Organizer

An intelligent browser extension that automatically categorizes and tags bookmarks, suggests related content, and archives old bookmarks using AI.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

- **AI-Powered Categorization**: Automatically categorize and tag your bookmarks using DeepSeek AI
- **Smart Suggestions**: Get personalized content recommendations based on your browsing history
- **Auto-Archiving**: Automatically archive old or unused bookmarks to keep your collection organized
- **Advanced Search**: Search bookmarks by keywords, categories, tags, or date ranges
- **Multi-Browser Support**: Works on Chrome, Edge, and Firefox (Manifest V3)
- **Privacy-Focused**: Your bookmark data stays on your machine; only metadata is sent to AI
- **Customizable**: Configure categories, archiving rules, and AI settings to your preference

## Tech Stack

### Frontend (Browser Extension)
- **Manifest V3**: Latest Chrome extension standard
- **HTML/CSS/JavaScript**: Modern web technologies
- **Chrome Extensions API**: Native browser capabilities

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **DeepSeek API**: AI processing engine

## Project Structure

```
ai-bookmarker/
├── backend/                 # Express.js backend server
│   ├── routes/             # API endpoint handlers
│   ├── services/           # Business logic and integrations
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── README.md           # Backend documentation
├── extension/              # Browser extension code
│   ├── popup.html/css/js   # Extension popup UI
│   ├── background.js       # Background service worker
│   ├── options.html/css/js # Settings page
│   ├── manifest.json       # Extension configuration
│   └── icons/              # Extension icons
└── CODEBUDDY.md           # Developer documentation
```

## Installation

### Prerequisites

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **DeepSeek API Key** (Get one from https://platform.deepseek.com/)
- **Chrome, Edge, or Firefox** browser

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ai-bookmarker
```

### Step 2: Set Up the Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` and add your DeepSeek API key:
```env
PORT=3000
DEEPSEEK_API_KEY=your_actual_api_key_here
```

5. Start the backend server:
```bash
npm start
```

The backend will start at `http://localhost:3000`

### Step 3: Install the Browser Extension

#### For Chrome/Edge:

1. Open your browser and navigate to `chrome://extensions/` or `edge://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" button
4. Select the `extension` folder from this repository

#### For Firefox:

1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file from the `extension` folder

### Step 4: Configure the Extension

1. Click the extension icon in your browser toolbar
2. Click the "Settings" button in the footer
3. Configure:
   - Backend API URL (default: http://localhost:3000/api)
   - Your DeepSeek API key
   - Archive threshold and auto-archive settings
   - AI categorization preferences
4. Click "Test Connection" to verify the backend is reachable
5. Click "Save Settings"

## Usage

### Categorizing Bookmarks

1. Open the extension popup
2. Click "AI Categorize All" to categorize all uncategorized bookmarks
3. Or, click the AI icon on individual bookmarks to categorize them one by one

### Getting Suggestions

1. Click the "Get Suggestions" button in the popup
2. The AI will analyze your bookmarks and suggest related content
3. Suggestions are prioritized by relevance (high, medium, low)

### Archiving Old Bookmarks

1. Click the "Archive Old" button
2. The extension will analyze bookmarks not accessed in the last 6 months (configurable)
3. Review the list and confirm to move them to the archive folder

### Searching Bookmarks

1. Use the search bar to find bookmarks by keywords
2. Click the filter icon to:
   - Filter by category
   - Sort by date added, title, category, or last accessed
3. Navigate through pages using the pagination controls

### Managing Settings

Access the settings page to configure:
- API connection settings
- Archive threshold (days)
- Auto-archive toggle
- AI categorization options
- Display preferences
- Data export/import

## API Documentation

The backend provides RESTful API endpoints for the extension:

- `POST /api/categorize` - Categorize bookmarks with AI
- `POST /api/categorize/single` - Categorize a single bookmark
- `POST /api/suggestions` - Get content suggestions
- `GET /api/suggestions/categories` - Get available categories
- `POST /api/archive/analyze` - Analyze bookmarks for archiving
- `POST /api/archive/quick` - Quick archive without AI
- `POST /api/search` - Search and filter bookmarks
- `GET /api/search/stats` - Get bookmark statistics

For detailed API documentation, see [backend/README.md](backend/README.md)

## Development

### Backend Development

```bash
cd backend
npm install
npm run dev  # Start with hot-reloading
```

### Extension Development

1. Make changes to extension files
2. Reload the extension in the browser:
   - Chrome/Edge: Click the reload icon on the extensions page
   - Firefox: Load the extension again or use the auto-reload extension

### Adding New Features

1. **Backend**: Add new routes in `backend/routes/` and register them in `server.js`
2. **Frontend**: Modify `popup.js` for UI features or `background.js` for background tasks
3. **API**: Update API endpoints in both backend routes and frontend JavaScript

## Troubleshooting

### Backend won't start

- Check if port 3000 is already in use
- Verify Node.js and npm are installed correctly
- Check that `.env` file exists with valid API key

### Extension can't connect to backend

- Verify the backend server is running (`http://localhost:3000`)
- Check the API URL in extension settings
- Test connection in the settings page
- Check browser console for error messages

### Categorization not working

- Verify DeepSeek API key is valid
- Check if you have API credits available
- Review backend logs for errors

### Bookmarks not loading

- Check browser permissions (bookmarks, storage, tabs)
- Reload the extension
- Check browser console for errors

## Security and Privacy

- **Local Data**: Your bookmarks are stored in your browser's bookmark system
- **AI Processing**: Only bookmark metadata (title, URL) is sent to DeepSeek API
- **No Tracking**: No analytics or tracking data is collected
- **Open Source**: Fully auditable code

## Performance

- **Lightweight**: Extension minimizes browser resource usage
- **Batch Processing**: Backend processes bookmarks in batches for efficiency
- **Rate Limiting**: API calls are rate-limited to prevent overuse
- **Caching**: Frequently accessed data is cached locally

## Browser Compatibility

- **Chrome**: v88+ (Manifest V3 support)
- **Edge**: v88+ (Chromium-based)
- **Firefox**: v109+ (Manifest V3 support)

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- **DeepSeek** for providing the AI API
- **Chrome Extensions Documentation** for guidance on Manifest V3
- The open-source community for various utility libraries

## Support

- **Issues**: Report bugs or request features on GitHub Issues
- **Documentation**: See [CODEBUDDY.md](CODEBUDDY.md) for developer documentation
- **Email**: For support inquiries, contact [maintainer-email]

## Roadmap

- [ ] Add machine learning models trained on user data
- [ ] Implement bookmark sharing between users
- [ ] Add integration with other bookmarking services
- [ ] Create mobile app companion
- [ ] Add bookmark analytics and insights
- [ ] Support for more AI providers

---

Made with ❤️ by the AI Bookmark Organizer team
