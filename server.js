require('dotenv').config();
const express = require('express');
const path = require('path');
const { loadLeaderboard, exists } = require('./services/storage');
const SchedulerService = require('./services/scheduler');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// CORS headers - allow same-origin and cross-origin requests
app.use((req, res, next) => {
  const origin = req.headers.origin || req.headers.host;
  res.header('Access-Control-Allow-Origin', origin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Handle preflight OPTIONS requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
});

// Global state for admin logging
const adminLogs = [];
let scheduler = null;

function addLog(level, message, data = null) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    data
  };
  adminLogs.push(logEntry);
  
  // Keep only last 100 logs
  if (adminLogs.length > 100) {
    adminLogs.shift();
  }
  
  // Also log to console
  const logMessage = `[${level.toUpperCase()}] ${message}`;
  if (level === 'error') {
    console.error(logMessage, data || '');
  } else {
    console.log(logMessage, data || '');
  }
}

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

        addLog('info', `Found existing data (age: ${ageMinutes.toFixed(1)} minutes)`);

        // If data is less than 30 minutes old, use it
        if (ageMinutes < 30) {
          addLog('info', 'Data is fresh, using cached version');
          return;
        } else {
          addLog('info', 'Data is stale, fetching fresh data in background');
        }
      }
    } else {
      addLog('info', 'No existing data found, will fetch from GitHub in background');
    }

    // Fetch fresh data in background (don't block server startup)
    scheduler.refreshData().catch(error => {
      addLog('error', 'Background data fetch failed', error.message);
    });

  } catch (error) {
    addLog('error', 'Error during data initialization', error.message);
    // Don't throw - let server start anyway
  }
}

/**
 * Setup routes function
 */
function setupRoutes() {
  console.log('Setting up routes...');
  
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
      addLog('error', 'Error serving leaderboard', error.message);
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
      addLog('error', 'Error serving status', error.message);
      res.status(500).json({ 
        error: 'Internal server error'
      });
    }
  });

  /**
   * GET /api/admin/info
   * Returns system information for debugging
   */
  app.get('/api/admin/info', async (req, res) => {
    try {
      const data = await loadLeaderboard();
      const fileExists = await exists();
      
      res.json({
        environment: {
          nodeVersion: process.version,
          platform: process.platform,
          isRailway: process.env.RAILWAY_ENVIRONMENT !== undefined,
          railwayEnv: process.env.RAILWAY_ENVIRONMENT || null,
          uptime: process.uptime()
        },
        config: {
          repo: config.github.repo,
          startDate: config.startDate,
          port: config.port,
          tokenConfigured: !!config.github.token,
          tokenPrefix: config.github.token ? config.github.token.substring(0, 10) + '...' : null
        },
        data: {
          fileExists,
          lastUpdated: data?.lastUpdated || null,
          dataAge: data?.lastUpdated ? ((Date.now() - new Date(data.lastUpdated)) / 1000 / 60).toFixed(1) + ' minutes' : null,
          dailyCount: data?.daily?.length || 0,
          weeklyCount: data?.weekly?.length || 0,
          monthlyCount: data?.monthly?.length || 0,
          overallCount: data?.overall?.length || 0
        },
        scheduler: {
          isRefreshing: scheduler?.isRefreshing || false
        }
      });
    } catch (error) {
      addLog('error', 'Error getting admin info', error.message);
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * GET /api/admin/logs
   * Returns recent logs
   */
  app.get('/api/admin/logs', (req, res) => {
    res.json({ logs: adminLogs });
  });

  /**
   * GET /api/admin/raw
   * Returns raw GitHub API data for debugging
   */
  app.get('/api/admin/raw', async (req, res) => {
    try {
      const fs = require('fs').promises;
      const path = require('path');
      const rawDataPath = path.join(__dirname, 'data', 'raw.json');
      
      try {
        const rawData = await fs.readFile(rawDataPath, 'utf8');
        res.json(JSON.parse(rawData));
      } catch (error) {
        if (error.code === 'ENOENT') {
          return res.status(404).json({ 
            error: 'Raw data not found',
            message: 'No raw data file exists yet. Trigger a refresh to generate it.'
          });
        }
        throw error;
      }
    } catch (error) {
      addLog('error', 'Error loading raw data', error.message);
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * POST /api/admin/refresh
   * Manually trigger data refresh
   */
  app.post('/api/admin/refresh', async (req, res) => {
    addLog('info', `POST /api/admin/refresh called from ${req.ip}`);
    
    try {
      if (!scheduler) {
        addLog('error', 'Scheduler not initialized');
        return res.status(500).json({ error: 'Scheduler not initialized' });
      }

      if (scheduler.isRefreshing) {
        addLog('info', 'Refresh already in progress');
        return res.status(409).json({ error: 'Refresh already in progress' });
      }

      addLog('info', 'Manual refresh triggered via admin panel');
      
      // Start refresh in background
      scheduler.refreshData()
        .then(() => {
          addLog('info', 'Manual refresh completed successfully');
        })
        .catch(error => {
          addLog('error', 'Manual refresh failed', error.message);
        });

      res.json({ 
        message: 'Refresh started',
        status: 'in_progress'
      });
    } catch (error) {
      addLog('error', 'Error triggering refresh', error.message);
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * GET /admin
   * Admin dashboard page
   */
  app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
  });

  // Static file serving - comes AFTER API routes
  app.use(express.static(path.join(__dirname, 'public')));

  // Serve index.html for root path
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
  
  console.log('Routes configured:');
  console.log('  GET  /api/leaderboard');
  console.log('  GET  /api/status');
  console.log('  GET  /api/admin/info');
  console.log('  GET  /api/admin/logs');
  console.log('  GET  /api/admin/raw');
  console.log('  POST /api/admin/refresh');
  console.log('  GET  /admin');
  console.log('  GET  /');
}

/**
 * Main startup function
 */
async function startServer() {
  try {
    addLog('info', 'Starting GitHub Activity Leaderboard Server');

    // Validate environment variables
    validateEnvironment();
    addLog('info', 'Environment validation passed', { repo: config.github.repo, startDate: config.startDate });

    // Setup routes first (synchronous)
    setupRoutes();
    addLog('info', 'Routes configured');

    // Initialize scheduler
    scheduler = new SchedulerService(
      config.github.token,
      config.github.repo,
      config.startDate
    );
    addLog('info', 'Scheduler initialized');

    // Initialize data (load from file or fetch from GitHub)
    await initializeData(scheduler);

    // Start the scheduler for periodic refreshes
    // On Railway (ephemeral filesystem), we need to fetch immediately
    const isRailway = process.env.RAILWAY_ENVIRONMENT !== undefined;
    addLog('info', `Starting scheduler (Railway: ${isRailway})`);
    await scheduler.start(isRailway); // Run immediately on Railway

    // Start Express server
    app.listen(config.port, () => {
      addLog('info', `Server running on port ${config.port}`);
      console.log('='.repeat(50));
      console.log(`Server running on port ${config.port}`);
      console.log(`Access the leaderboard at: http://localhost:${config.port}`);
      console.log(`Admin panel at: http://localhost:${config.port}/admin`);
      console.log('='.repeat(50));
    });

  } catch (error) {
    addLog('error', 'Failed to start server', error.message);
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Start the server
startServer();
