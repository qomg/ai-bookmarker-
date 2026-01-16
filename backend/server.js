require('dotenv').config();
const express = require('express');
const cors = require('cors');
const categorizeRouter = require('./routes/categorize');
const suggestionsRouter = require('./routes/suggestions');
const archiveRouter = require('./routes/archive');
const searchRouter = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI Bookmark Organizer Backend is running' });
});

// API Routes
app.use('/api/categorize', categorizeRouter);
app.use('/api/suggestions', suggestionsRouter);
app.use('/api/archive', archiveRouter);
app.use('/api/search', searchRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      status: 404
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`AI Bookmark Organizer Backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
