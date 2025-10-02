const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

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
 * @returns {Promise<void>}
 */
async function saveLeaderboard(data) {
  try {
    // Ensure data directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Write data to file with pretty formatting
    await fs.writeFile(
      LEADERBOARD_FILE,
      JSON.stringify(data, null, 2),
      'utf8'
    );
  } catch (error) {
    console.error('Error saving leaderboard:', error.message);
    throw error;
  }
}

module.exports = {
  loadLeaderboard,
  saveLeaderboard,
  exists
};
