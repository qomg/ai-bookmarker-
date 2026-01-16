# Quick Start Guide

Get the AI-Powered Bookmark Organizer up and running in 5 minutes!

## Prerequisites

- Node.js installed (v14+)
- DeepSeek API key (free at https://platform.deepseek.com/)
- Chrome, Edge, or Firefox browser

## Step-by-Step Setup

### 1️⃣ Set Up the Backend (2 minutes)

Open your terminal and run:

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file and add your DeepSeek API key
# On Mac/Linux: nano .env
# On Windows: notepad .env

# Start the server
npm start
```

Keep this terminal window open. You should see:
```
AI Bookmark Organizer Backend running on port 3000
Health check: http://localhost:3000/health
```

### 2️⃣ Install the Extension (2 minutes)

#### For Chrome/Edge:
1. Open `chrome://extensions/` or `edge://extensions/`
2. Toggle "Developer mode" ON (top right)
3. Click "Load unpacked"
4. Select the `extension` folder
5. Click the extension icon in your toolbar

#### For Firefox:
1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Go to `extension` folder and select `manifest.json`

### 3️⃣ Configure & Test (1 minute)

1. In the extension popup, click **Settings**
2. Enter:
   - **Backend API URL**: `http://localhost:3000/api`
   - **Deepseek API Key**: Your API key from step 1
3. Click **Test Connection** - you should see "Connection successful!"
4. Click **Save Settings**

## That's It! 🎉

Now you can:
- **Categorize**: Click "AI Categorize All" to organize your bookmarks
- **Search**: Use the search bar to find specific bookmarks
- **Suggest**: Click "Get Suggestions" for content recommendations
- **Archive**: Click "Archive Old" to clean up unused bookmarks

## Troubleshooting

### "Connection failed" error
- Make sure the backend server is still running (check terminal)
- Verify the API URL is exactly `http://localhost:3000/api`
- Try accessing `http://localhost:3000/health` in your browser

### Backend won't start
- Check if port 3000 is already in use
- Verify you installed dependencies with `npm install`
- Check that your `.env` file has a valid API key

### Extension not loading
- Make sure you selected the `extension` folder (not the root)
- Try reloading the extension from the extensions page
- Check for any error messages in the browser console

## Next Steps

- Read the full [INSTALLATION.md](INSTALLATION.md) for detailed setup
- Check [backend/README.md](backend/README.md) for API documentation
- See [CODEBUDDY.md](CODEBUDDY.md) for developer information

## Need Help?

- Open an issue on GitHub
- Check the documentation in the project
- Review the browser console for error messages

---

Happy bookmark organizing! 📚✨
