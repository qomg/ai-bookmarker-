# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with code in this repository.

## Project Overview

This is an AI-Powered Bookmark Organizer browser extension that automatically categorizes and tags bookmarks, suggests related content, and archives unused bookmarks. The project is currently in the planning phase with only documentation present.

## Planned Architecture

### Directory Structure
- `extension/` - Browser extension frontend code
  - HTML files for UI components (bookmark list, settings page)
  - CSS for styling
  - JavaScript for functionality and backend communication
  - Manifest V3 configuration file
- `backend/` - Server-side code
  - Express.js server setup
  - API integration with deepseek 3.5
  - Endpoints for AI requests (categorization, suggestions) and user data management

### Tech Stack

**Frontend:**
- Manifest V3 (latest Chrome extension standard)
- HTML, CSS, JavaScript
- Target browsers: Chrome, Edge, Firefox

**Backend:**
- Express.js (Node.js framework)
- deepseek 3.5 API for AI processing

**Key Features:**
1. Automatic categorization and tagging using AI
2. Content suggestions based on existing bookmarks
3. Archiving of old/unused bookmarks
4. Search and filter capabilities
5. Customizable categories, tags, and archiving rules

## Development Status

This repository currently contains only documentation (README.md) with a detailed Product Requirements Document (PRD). No code has been implemented yet.

When implementing this project:
- Frontend should follow Manifest V3 security requirements
- Backend should implement rate limiting for deepseek API calls
- AI processing should occur on backend to minimize sensitive data exposure
- Design with privacy and security in mind, complying with browser extension policies
- Ensure lightweight performance to avoid browser slowdown
- Follow WCAG accessibility guidelines for UI
