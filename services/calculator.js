/**
 * Calculator Service
 * Processes GitHub activity data into time-based leaderboards
 */

class CalculatorService {
  /**
   * Filters activities by time range
   * @param {Array} activities - Array of activity objects with createdAt timestamps
   * @param {string} range - Time range: 'daily', 'weekly', 'monthly', 'overall'
   * @param {string} startDate - Start date for 'overall' range (YYYY-MM-DD)
   * @returns {Array} Filtered activities
   */
  filterByTimeRange(activities, range, startDate) {
    const now = new Date();
    let rangeStart;

    switch (range) {
      case 'daily':
        // Current day (00:00 UTC to now)
        rangeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        break;

      case 'weekly':
        // Current week (Monday 00:00 UTC to now)
        const dayOfWeek = now.getUTCDay();
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Sunday is 0, Monday is 1
        rangeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysToMonday));
        break;

      case 'monthly':
        // Current month (1st 00:00 UTC to now)
        rangeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        break;

      case 'overall':
        // From start date to now
        rangeStart = new Date(startDate);
        break;

      default:
        throw new Error(`Invalid time range: ${range}`);
    }

    return activities.filter(activity => {
      const activityDate = new Date(activity.createdAt);
      return activityDate >= rangeStart && activityDate <= now;
    });
  }

  /**
   * Aggregates activities by contributor
   * @param {Object} githubData - Object with pullRequests and comments arrays
   * @param {Array} filteredPRs - Filtered pull requests for the time range
   * @param {Array} filteredComments - Filtered comments for the time range
   * @returns {Map} Map of username to activity counts
   */
  aggregateActivities(githubData, filteredPRs, filteredComments) {
    const contributors = new Map();

    // Helper to initialize contributor
    const getContributor = (username) => {
      if (!contributors.has(username)) {
        contributors.set(username, {
          username,
          prsOpened: 0,
          prsMerged: 0,
          comments: 0
        });
      }
      return contributors.get(username);
    };

    // Count PRs opened
    filteredPRs.forEach(pr => {
      const contributor = getContributor(pr.author);
      contributor.prsOpened++;
    });

    // Count PRs merged (by the person who merged them)
    filteredPRs.forEach(pr => {
      if (pr.merged && pr.mergedBy) {
        const contributor = getContributor(pr.mergedBy);
        contributor.prsMerged++;
      }
    });

    // Count comments
    filteredComments.forEach(comment => {
      const contributor = getContributor(comment.author);
      contributor.comments++;
    });

    return contributors;
  }

  /**
   * Sorts contributors by total activity and assigns ranks
   * @param {Map} contributors - Map of contributors with activity counts
   * @returns {Array} Sorted array of contributors with ranks
   */
  sortAndRank(contributors) {
    // Convert Map to array
    const contributorArray = Array.from(contributors.values());

    // Sort by total activity (descending), then alphabetically by username
    contributorArray.sort((a, b) => {
      const totalA = a.prsOpened + a.prsMerged + a.comments;
      const totalB = b.prsOpened + b.prsMerged + b.comments;

      if (totalB !== totalA) {
        return totalB - totalA; // Higher total first
      }

      // If tied, sort alphabetically
      return a.username.localeCompare(b.username);
    });

    // Assign ranks
    contributorArray.forEach((contributor, index) => {
      contributor.rank = index + 1;
    });

    return contributorArray;
  }

  /**
   * Generates all 4 leaderboards (daily, weekly, monthly, overall)
   * @param {Object} githubData - Object with pullRequests and comments arrays
   * @param {string} startDate - Start date for overall tracking (YYYY-MM-DD)
   * @returns {Object} Object with all leaderboards and metadata
   */
  calculateLeaderboards(githubData, startDate = '2024-10-01') {
    const { pullRequests, comments } = githubData;
    const ranges = ['daily', 'weekly', 'monthly', 'overall'];
    const leaderboards = {};

    ranges.forEach(range => {
      // Filter PRs and comments by time range
      const filteredPRs = this.filterByTimeRange(pullRequests, range, startDate);
      const filteredComments = this.filterByTimeRange(comments, range, startDate);

      // Aggregate activities by contributor
      const contributors = this.aggregateActivities(githubData, filteredPRs, filteredComments);

      // Sort and rank
      leaderboards[range] = this.sortAndRank(contributors);
    });

    return {
      lastUpdated: new Date().toISOString(),
      startDate,
      daily: leaderboards.daily,
      weekly: leaderboards.weekly,
      monthly: leaderboards.monthly,
      overall: leaderboards.overall
    };
  }
}

module.exports = CalculatorService;
