# Requirements Document

## Introduction

This is a fun, lightweight web app that displays a GitHub activity leaderboard for a specific repository. The app crawls GitHub data every 30 minutes, calculates contributor scores based on PR activity, and displays a visually appealing leaderboard. It's designed as a simple, deployable web app for Railway with no separate backend - just a straightforward Node.js app that serves a web interface.

## Requirements

### Requirement 1: GitHub Data Crawling

**User Story:** As a user, I want the app to automatically fetch GitHub activity data from a specific repository, so that I can see contributor rankings.

#### Acceptance Criteria

1. WHEN the app starts THEN the system SHALL fetch data from the configured GitHub repository using the GitHub API
2. WHEN fetching data THEN the system SHALL retrieve all pull requests with author, comments, and merge information
3. WHEN the app is running THEN the system SHALL automatically refresh data every 30 minutes
4. WHEN using the GitHub API THEN the system SHALL authenticate using a GitHub token from environment variables
5. IF the API call fails THEN the system SHALL log the error and continue serving the last successful data

### Requirement 2: Activity Scoring with Time Periods

**User Story:** As a user, I want to see contributors ranked by their activity across different time periods, so that I can track recent activity and overall contributions.

#### Acceptance Criteria

1. WHEN calculating scores THEN the system SHALL count PRs opened by each contributor
2. WHEN calculating scores THEN the system SHALL count PRs merged by each contributor
3. WHEN calculating scores THEN the system SHALL count PR comments made by each contributor
4. WHEN generating rankings THEN the system SHALL create separate leaderboards for daily, weekly, monthly, and overall time periods
5. WHEN calculating daily rankings THEN the system SHALL include only activity from the current day (UTC)
6. WHEN calculating weekly rankings THEN the system SHALL include only activity from the current week (Monday to Sunday, UTC)
7. WHEN calculating monthly rankings THEN the system SHALL include only activity from the current month (UTC)
8. WHEN calculating overall rankings THEN the system SHALL include all activity since the configured start date
9. WHEN the start date is configured THEN the system SHALL read it from the START_DATE environment variable (format: YYYY-MM-DD)
10. WHEN no start date is configured THEN the system SHALL default to October 1, 2024
11. WHEN generating rankings THEN the system SHALL sort contributors by total activity in descending order
12. WHEN contributors have equal scores THEN the system SHALL order them alphabetically by username

### Requirement 3: Fun Web Interface with Time Period Tabs

**User Story:** As a user, I want to view a visually appealing leaderboard with different time periods, so that I can see both recent and overall contributor activity.

#### Acceptance Criteria

1. WHEN accessing the web app THEN the system SHALL display tabs for Daily, Weekly, Monthly, and Overall leaderboards
2. WHEN clicking a tab THEN the system SHALL display the leaderboard for that time period
3. WHEN displaying contributors THEN the system SHALL show username, total score, and activity breakdown (PRs opened, merged, comments)
4. WHEN showing the top 3 contributors THEN the system SHALL highlight them with special styling (gold, silver, bronze)
5. WHEN the page loads THEN the system SHALL display the last update timestamp
6. WHEN viewing the Overall tab THEN the system SHALL display the start date being used for tracking
7. WHEN viewing on any device THEN the system SHALL display a responsive, mobile-friendly layout
8. WHEN displaying the leaderboard THEN the system SHALL use fun, engaging visual design elements

### Requirement 4: Railway Deployment

**User Story:** As a developer, I want to easily deploy the app to Railway, so that it can run continuously without manual intervention.

#### Acceptance Criteria

1. WHEN deploying to Railway THEN the system SHALL read configuration from environment variables
2. WHEN configuring the app THEN the system SHALL require GITHUB_TOKEN and GITHUB_REPO environment variables
3. WHEN configuring the app THEN the system SHALL accept an optional START_DATE environment variable (format: YYYY-MM-DD)
4. WHEN the app starts THEN the system SHALL validate required environment variables are present
5. WHEN deployed THEN the system SHALL serve the web interface on the PORT environment variable
6. WHEN running on Railway THEN the system SHALL keep data in memory (no database required)
