const GitHubService = require('./github');
const CalculatorService = require('./calculator');
const { saveLeaderboard, saveRawData } = require('./storage');

class SchedulerService {
  constructor(githubToken, githubRepo, startDate = '2024-10-01') {
    this.githubService = new GitHubService(githubToken, githubRepo);
    this.calculatorService = new CalculatorService();
    this.startDate = startDate;
    this.intervalId = null;
    this.isRefreshing = false;
  }

  /**
   * Refreshes data by fetching from GitHub, calculating leaderboards, and saving to JSON
   * @returns {Promise<Object>} The updated leaderboard data
   */
  async refreshData() {
    if (this.isRefreshing) {
      console.log('Refresh already in progress, skipping...');
      return null;
    }

    this.isRefreshing = true;
    const startTime = Date.now();

    try {
      console.log(`[${new Date().toISOString()}] Starting data refresh cycle...`);

      // Fetch data from GitHub (only from start date onwards)
      const githubData = await this.githubService.collectActivityData(this.startDate);

      // Save raw data for debugging
      await saveRawData(githubData);

      // Calculate leaderboards
      const leaderboards = this.calculatorService.calculateLeaderboards(githubData, this.startDate);

      // Save to JSON file with raw data and repository info
      await saveLeaderboard(leaderboards, githubData, this.githubService.getRepository());

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`[${new Date().toISOString()}] Data refresh completed successfully in ${duration}s`);

      return leaderboards;

    } catch (error) {
      console.error(`[${new Date().toISOString()}] Data refresh failed:`, error.message);
      console.error('Will retry on next scheduled interval');
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * Starts the 30-minute refresh interval
   * @param {boolean} runImmediately - Whether to run refresh immediately on start
   * @returns {Promise<void>}
   */
  async start(runImmediately = false) {
    if (this.intervalId) {
      console.log('Scheduler is already running');
      return;
    }

    console.log('Starting scheduler with 30-minute refresh interval...');

    // Run immediately if requested
    if (runImmediately) {
      try {
        await this.refreshData();
      } catch (error) {
        // Error already logged in refreshData
      }
    }

    // Set up 30-minute interval
    const THIRTY_MINUTES = 30 * 60 * 1000;
    this.intervalId = setInterval(async () => {
      try {
        await this.refreshData();
      } catch (error) {
        // Error already logged in refreshData
      }
    }, THIRTY_MINUTES);

    console.log('Scheduler started successfully. Next refresh in 30 minutes.');
  }

  /**
   * Stops the refresh interval
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Scheduler stopped');
    }
  }
}

module.exports = SchedulerService;
