const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const RAW_DATA_FILE = path.join(DATA_DIR, 'raw.json');

/**
 * Check if the leaderboard file exists
 * @returns {Promise<boolean>}
 */
async function exists() {
  try {
    await fs.access(LEADERBOARD_FILE);
    return true;
  } catch {
    return false;
  }
}

/**
 * Load leaderboard data from JSON file
 * @returns {Promise<Object|null>} Leaderboard data or null if file doesn't exist
 */
async function loadLeaderboard() {
  try {
    const fileExists = await exists();
    if (!fileExists) {
      return null;
    }

    const data = await fs.readFile(LEADERBOARD_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('Corrupted JSON file detected:', error.message);
      return null;
    }
    console.error('Error loading leaderboard:', error.message);
    throw error;
  }
}

/**
 * Save leaderboard data to JSON file
 * @param {Object} data - Leaderboard data to save
 * @param {Object} rawData - Raw GitHub data (pullRequests and comments) for client-side filtering
 * @param {string} repository - Repository name in format "owner/repo"
 * @returns {Promise<void>}
 */
async function saveLeaderboard(data, rawData = null, repository = null) {
  try {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Combine leaderboard data with raw data and repository info
    const combinedData = {
      ...data,
      rawData: rawData || null,
      repository: repository || null
    };
    
    // Write data to file with pretty formatting
    await fs.writeFile(
      LEADERBOARD_FILE,
      JSON.stringify(combinedData, null, 2),
      'utf8'
    );
  } catch (error) {
    console.error('Error saving leaderboard:', error.message);
    throw error;
  }
}

/**
 * Save raw GitHub API data to JSON file for debugging
 * @param {Object} data - Raw data from GitHub API (pullRequests and comments)
 * @returns {Promise<void>}
 */
async function saveRawData(data) {
  try {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Add metadata
    const rawDataWithMeta = {
      fetchedAt: new Date().toISOString(),
      pullRequestsCount: data.pullRequests?.length || 0,
      commentsCount: data.comments?.length || 0,
      data: data
    };
    
    // Write data to file with pretty formatting
    await fs.writeFile(
      RAW_DATA_FILE,
      JSON.stringify(rawDataWithMeta, null, 2),
      'utf8'
    );
    
    console.log(`Raw data saved to ${RAW_DATA_FILE}`);
  } catch (error) {
    console.error('Error saving raw data:', error.message);
    // Don't throw - this is optional debugging data
  }
}

module.exports = {
  loadLeaderboard,
  saveLeaderboard,
  saveRawData,
  exists
};
