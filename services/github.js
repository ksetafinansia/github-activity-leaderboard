const { Octokit } = require('@octokit/rest');

class GitHubService {
  constructor(token, repo) {
    if (!token) {
      throw new Error('GITHUB_TOKEN is required');
    }
    if (!repo || !repo.includes('/')) {
      throw new Error('GITHUB_REPO must be in format "owner/repo"');
    }

    this.octokit = new Octokit({ auth: token });
    const [owner, repoName] = repo.split('/');
    this.owner = owner;
    this.repo = repoName;
    this.fullRepo = repo; // Store full repo name for reference
  }

  /**
   * Returns the full repository name in format "owner/repo"
   * @returns {string} Repository name
   */
  getRepository() {
    return this.fullRepo;
  }

  /**
   * Fetches all pull requests with pagination
   * @param {string} startDate - ISO date string to filter PRs from (e.g., '2024-10-01')
   * @returns {Promise<Array>} Array of PR objects with relevant metadata
   */
  async fetchAllPullRequests(startDate = '2024-10-01') {
    try {
      const allPRs = [];
      let page = 1;
      const perPage = 100;
      const filterDate = new Date(startDate);

      console.log(`Fetching PRs created on or after ${startDate}...`);

      while (true) {
        const response = await this.octokit.pulls.list({
          owner: this.owner,
          repo: this.repo,
          state: 'all',
          per_page: perPage,
          page: page,
          sort: 'created',
          direction: 'desc'
        });

        if (response.data.length === 0) {
          break;
        }

        // Extract relevant PR data and filter by date
        const prs = response.data
          .filter(pr => {
            const createdDate = new Date(pr.created_at);
            return createdDate >= filterDate;
          })
          .map(pr => ({
            number: pr.number,
            author: pr.user.login,
            createdAt: pr.created_at,
            mergedBy: pr.merged_by ? pr.merged_by.login : null,
            mergedAt: pr.merged_at,
            merged: pr.merged_at !== null
          }));

        allPRs.push(...prs);

        // If we got PRs older than our filter date, we can stop
        const oldestPRDate = new Date(response.data[response.data.length - 1].created_at);
        if (oldestPRDate < filterDate) {
          console.log(`Reached PRs older than ${startDate}, stopping pagination`);
          break;
        }

        // Check if we've reached the last page
        if (response.data.length < perPage) {
          break;
        }

        page++;
      }

      console.log(`Fetched ${allPRs.length} pull requests (from ${startDate} onwards)`);
      return allPRs;

    } catch (error) {
      if (error.status === 403 && error.response?.headers['x-ratelimit-remaining'] === '0') {
        const resetTime = new Date(error.response.headers['x-ratelimit-reset'] * 1000);
        console.error(`GitHub API rate limit exceeded. Resets at ${resetTime.toISOString()}`);
        throw new Error(`Rate limit exceeded. Resets at ${resetTime.toISOString()}`);
      }
      
      if (error.status === 404) {
        throw new Error(`Repository ${this.owner}/${this.repo} not found. Check GITHUB_REPO configuration.`);
      }

      console.error('Error fetching pull requests:', error.message);
      throw error;
    }
  }

  /**
   * Fetches comments for a specific pull request
   * @param {number} prNumber - The PR number
   * @returns {Promise<Array>} Array of comment objects
   */
  async fetchPRComments(prNumber) {
    try {
      const comments = [];

      // Fetch PR review comments
      const reviewComments = await this.octokit.pulls.listReviewComments({
        owner: this.owner,
        repo: this.repo,
        pull_number: prNumber,
        per_page: 100
      });

      comments.push(...reviewComments.data.map(comment => ({
        prNumber: prNumber,
        author: comment.user.login,
        createdAt: comment.created_at
      })));

      // Fetch issue comments (general PR comments)
      const issueComments = await this.octokit.issues.listComments({
        owner: this.owner,
        repo: this.repo,
        issue_number: prNumber,
        per_page: 100
      });

      comments.push(...issueComments.data.map(comment => ({
        prNumber: prNumber,
        author: comment.user.login,
        createdAt: comment.created_at
      })));

      return comments;

    } catch (error) {
      // Log but don't fail - some PRs might not have comments accessible
      console.warn(`Warning: Could not fetch comments for PR #${prNumber}:`, error.message);
      return [];
    }
  }

  /**
   * Orchestrates full data collection from GitHub
   * @param {string} startDate - ISO date string to filter data from (e.g., '2024-10-01')
   * @returns {Promise<Object>} Object containing pullRequests and comments arrays
   */
  async collectActivityData(startDate = '2024-10-01') {
    try {
      console.log(`Starting data collection for ${this.owner}/${this.repo} from ${startDate}...`);
      
      const filterDate = new Date(startDate);
      
      // Fetch all pull requests from start date onwards
      const pullRequests = await this.fetchAllPullRequests(startDate);

      // Fetch comments for each PR and filter by date
      const allComments = [];
      let processedCount = 0;

      for (const pr of pullRequests) {
        const comments = await this.fetchPRComments(pr.number);
        
        // Filter comments to only include those from start date onwards
        const filteredComments = comments.filter(comment => {
          const commentDate = new Date(comment.createdAt);
          return commentDate >= filterDate;
        });
        
        allComments.push(...filteredComments);
        
        processedCount++;
        if (processedCount % 10 === 0) {
          console.log(`Processed ${processedCount}/${pullRequests.length} PRs...`);
        }

        // Small delay to avoid hitting rate limits too quickly
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`Data collection complete. ${pullRequests.length} PRs, ${allComments.length} comments (from ${startDate} onwards)`);

      return {
        pullRequests,
        comments: allComments
      };

    } catch (error) {
      console.error('Error collecting activity data:', error.message);
      throw error;
    }
  }
}

module.exports = GitHubService;
