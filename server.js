require('dotenv').config();
const express = require('express');
const path = require('path');
const { loadLeaderboard, exists } = require('./services/storage');
const SchedulerService = require('./services/scheduler');

const app = express();

// Configuration
const config = {
  github: {
    token: process.env.GITHUB_TOKEN,
    repo: process.env.GITHUB_REPO
  },
  startDate: process.env.START_DATE || '2024-10-01',
  port: process.env.PORT || 3000
};

/**
 * Validates required environment variables
 * @throws {Error} If required variables are missing
 */
function validateEnvironment() {
  const errors = [];

  if (!config.github.token) {
    errors.push('GITHUB_TOKEN is required');
  }

  if (!config.github.repo) {
    errors.push('GITHUB_REPO is required (format: "owner/repo")');
  } else if (!config.github.repo.includes('/')) {
    errors.push('GITHUB_REPO must be in format "owner/repo"');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.map(e => `  - ${e}`).join('\n')}`);
  }

  console.log('Environment validation passed');
  console.log(`  Repository: ${config.github.repo}`);
  console.log(`  Start Date: ${config.startDate}`);
}

/**
 * Initializes the application data
 * Checks if JSON file exists and is fresh, otherwise fetches from GitHub
 * @param {SchedulerService} scheduler - The scheduler service instance
 * @returns {Promise<void>}
 */
async function initializeData(scheduler) {
  try {
    const fileExists = await exists();

    if (fileExists) {
      const data = await loadLeaderboard();
      
      if (data && data.lastUpdated) {
        const lastUpdate = new Date(data.lastUpdated);
        const now = new Date();
        const ageMinutes = (now - lastUpdate) / (1000 * 60);

        console.log(`Found existing data (last updated ${ageMinutes.toFixed(1)} minutes ago)`);

        // If data is less than 30 minutes old, use it
        if (ageMinutes < 30) {
          console.log('Data is fresh, using cached version');
          return;
        } else {
          console.log('Data is stale, fetching fresh data...');
        }
      }
    } else {
      console.log('No existing data found, will fetch from GitHub in background...');
    }

    // Fetch fresh data in background (don't block server startup)
    scheduler.refreshData().catch(error => {
      console.error('Background data fetch failed:', error.message);
    });

  } catch (error) {
    console.error('Error during data initialization:', error.message);
    // Don't throw - let server start anyway
  }
}

/**
 * Main startup function
 */
async function setupRoutes() {
  // API Endpoints - MUST be defined before static file serving
  
  /**
   * GET /api/leaderboard
   * Returns the current leaderboard data from JSON file
   */
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const data = await loadLeaderboard();
      
      if (!data) {
        return res.status(503).json({ 
          error: 'Data not yet available',
          message: 'Leaderboard data is being fetched from GitHub. This may take a few minutes on first load. Please refresh the page in a moment.',
          isInitializing: true
        });
      }

      res.json(data);
    } catch (error) {
      console.error('Error serving leaderboard:', error.message);
      res.status(500).json({ 
        error: 'Internal server error',
        message: 'Failed to load leaderboard data. Please check server logs for details.'
      });
    }
  });

  /**
   * GET /api/status
   * Returns last update time and start date
   */
  app.get('/api/status', async (req, res) => {
    try {
      const data = await loadLeaderboard();
      
      if (!data) {
        return res.status(503).json({ 
          error: 'Data not yet available',
          lastUpdated: null,
          startDate: config.startDate
        });
      }

      res.json({
        lastUpdated: data.lastUpdated,
        startDate: data.startDate,
        status: 'ok'
      });
    } catch (error) {
      console.error('Error serving status:', error.message);
      res.status(500).json({ 
        error: 'Internal server error'
      });
    }
  });

  // Static file serving - comes AFTER API routes
  app.use(express.static(path.join(__dirname, 'public')));

  // Serve index.html for root path
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

/**
 * Main startup function
 */
async function startServer() {
  try {
    console.log('='.repeat(50));
    console.log('GitHub Activity Leaderboard Server');
    console.log('='.repeat(50));

    // Validate environment variables
    validateEnvironment();

    // Setup routes first
    await setupRoutes();

    // Initialize scheduler
    const scheduler = new SchedulerService(
      config.github.token,
      config.github.repo,
      config.startDate
    );

    // Initialize data (load from file or fetch from GitHub)
    await initializeData(scheduler);

    // Start the scheduler for periodic refreshes
    // On Railway (ephemeral filesystem), we need to fetch immediately
    const isRailway = process.env.RAILWAY_ENVIRONMENT !== undefined;
    await scheduler.start(isRailway); // Run immediately on Railway

    // Start Express server
    app.listen(config.port, () => {
      console.log('='.repeat(50));
      console.log(`Server running on port ${config.port}`);
      console.log(`Access the leaderboard at: http://localhost:${config.port}`);
      console.log('='.repeat(50));
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Start the server
startServer();
