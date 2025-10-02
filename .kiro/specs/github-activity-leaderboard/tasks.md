# Implementation Plan

- [x] 1. Set up project structure and dependencies
  - Create package.json with Express, Octokit, and node-fetch dependencies
  - Create directory structure (services/, public/, data/)
  - Add .gitignore for node_modules and data/leaderboard.json
  - Create .env.example with required environment variables
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 2. Implement storage service for JSON file persistence
  - Create services/storage.js with loadLeaderboard() function
  - Implement saveLeaderboard() function to write JSON file
  - Add exists() function to check if file exists
  - Handle file creation and directory creation if needed
  - Add error handling for corrupted JSON files
  - _Requirements: 1.5_

- [x] 3. Implement GitHub API client
  - Create services/github.js with Octokit initialization
  - Implement fetchAllPullRequests() to get PRs with pagination
  - Implement fetchPRComments() to get comments for each PR
  - Create collectActivityData() to orchestrate full data collection
  - Add error handling for rate limits and API failures
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 4. Implement calculator service for time-based leaderboards
  - Create services/calculator.js with time range filtering functions
  - Implement filterByTimeRange() for daily, weekly, monthly, overall periods
  - Create aggregateActivities() to count PRs opened, merged, and comments per contributor
  - Implement sortAndRank() to sort by total activity and assign ranks
  - Add calculateLeaderboards() to generate all 4 leaderboards
  - Handle ties by sorting alphabetically by username
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12_

- [x] 5. Implement scheduler service for 30-minute refresh
  - Create services/scheduler.js with start() function
  - Implement refreshData() to fetch from GitHub, calculate, and save to JSON
  - Set up 30-minute interval using setInterval
  - Add logging for refresh cycles
  - _Requirements: 1.3_

- [x] 6. Create Express server with API endpoints
  - Create server.js with Express setup
  - Implement startup flow: load config, check JSON file, fetch if needed
  - Create GET /api/leaderboard endpoint that reads from JSON file
  - Create GET /api/status endpoint for last update time
  - Add static file serving for public/ directory
  - Validate environment variables on startup
  - Start scheduler after initial data load
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 7. Build frontend HTML structure
  - Create public/index.html with header and title
  - Add tabs for Daily, Weekly, Monthly, Overall
  - Create table structure with columns: Rank, Contributor, PRs Opened, PRs Merged, Comments
  - Add last updated timestamp display
  - Add loading indicator element
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6, 3.7_

- [x] 8. Implement frontend JavaScript logic
  - Create public/app.js with fetchLeaderboard() function
  - Implement renderLeaderboard() to populate table for selected period
  - Add switchTab() function for tab switching
  - Implement highlightTopThree() for gold/silver/bronze styling
  - Add auto-refresh every 30 minutes
  - Handle loading states and errors
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.8_

- [x] 9. Create fun, responsive CSS styling
  - Create public/style.css with mobile-first responsive design
  - Style tabs with active state
  - Add top 3 highlighting (gold #FFD700, silver #C0C0C0, bronze #CD7F32)
  - Implement smooth transitions and hover effects
  - Add gradient backgrounds and modern design elements
  - Ensure mobile-friendly layout
  - _Requirements: 3.3, 3.4, 3.7, 3.8_

- [x] 10. Add Railway deployment configuration
  - Create railway.json or use package.json start script
  - Document environment variables in README
  - Test deployment process
  - Verify PORT environment variable handling
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 11. Write README with setup instructions
  - Document required environment variables
  - Add local development setup steps
  - Include Railway deployment instructions
  - Add example .env configuration
  - Document API endpoints
  - _Requirements: 4.1, 4.2, 4.3_

