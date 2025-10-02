# Design Document

## Overview

A lightweight Node.js web app that displays GitHub activity leaderboards across different time periods (daily, weekly, monthly, overall). The app fetches data from GitHub every 30 minutes, calculates contributor scores, and serves a fun, responsive web interface. Designed for easy deployment to Railway with no database required.

**Technology Stack:**
- Node.js with Express.js (serves both API and static files)
- Vanilla JavaScript or lightweight framework for frontend
- Octokit for GitHub API
- In-memory data storage
- Environment-based configuration

## Architecture

```
┌─────────────────┐
│   Web Browser   │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────────────────┐
│   Express Server            │
│  ┌─────────────────────┐   │
│  │  Static Files       │   │
│  │  (HTML/CSS/JS)      │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │  API Endpoints      │   │
│  │  /api/leaderboard   │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │  Background Jobs    │   │
│  │  (30min refresh)    │   │
│  └─────────────────────┘   │
└────────┬────────────────────┘
         │
         ▼
    ┌────────┐
    │ GitHub │
    │  API   │
    └────────┘
```

### Data Flow

1. App starts → validates env vars → checks data/leaderboard.json
2. If JSON exists and is fresh (<30min old) → load from file
3. If JSON doesn't exist or is stale → fetch from GitHub → calculate → save to JSON
4. Background job runs every 30 minutes → fetches PR data → calculates scores → saves to JSON
5. Frontend loads → calls /api/leaderboard → server reads from JSON file → returns data
6. User switches tabs → frontend displays relevant time period from cached data

## Components and Interfaces

### Backend Structure

```
/
├── server.js              # Main Express server
├── services/
│   ├── github.js         # GitHub API client
│   ├── calculator.js     # Score calculation logic
│   ├── storage.js        # JSON file read/write
│   └── scheduler.js      # 30-minute refresh job
├── data/
│   └── leaderboard.json  # Persistent cache
├── public/
│   ├── index.html        # Main page
│   ├── style.css         # Styling
│   └── app.js            # Frontend logic
└── package.json
```

### 1. GitHub Service (`services/github.js`)

Fetches data from GitHub API.

**Key Functions:**
- `fetchAllPullRequests()`: Gets all PRs with metadata
- `fetchPRComments(prNumber)`: Gets comments for a PR
- `collectActivityData()`: Orchestrates full data collection

**API Calls:**
- `GET /repos/{owner}/{repo}/pulls?state=all&per_page=100`
- `GET /repos/{owner}/{repo}/pulls/{number}/comments`
- `GET /repos/{owner}/{repo}/issues/{number}/comments`

**Returns:**
```javascript
{
  pullRequests: [
    {
      number: 123,
      author: "username",
      createdAt: "2024-10-15T10:00:00Z",
      mergedBy: "reviewer",
      mergedAt: "2024-10-16T14:30:00Z",
      merged: true
    }
  ],
  comments: [
    {
      prNumber: 123,
      author: "commenter",
      createdAt: "2024-10-15T12:00:00Z"
    }
  ]
}
```

### 2. Calculator Service (`services/calculator.js`)

Processes GitHub data into time-based leaderboards.

**Key Functions:**
- `calculateLeaderboards(githubData, startDate)`: Creates all 4 leaderboards
- `filterByTimeRange(activities, range)`: Filters activities by time period
- `aggregateActivities(activities)`: Counts each activity type per contributor
- `sortAndRank(contributors)`: Sorts by total activity (sum of all categories) and assigns ranks

**Time Ranges:**
- Daily: Current day (00:00 UTC to now)
- Weekly: Current week (Monday 00:00 UTC to now)
- Monthly: Current month (1st 00:00 UTC to now)
- Overall: Start date to now

**Returns:**
```javascript
{
  lastUpdated: "2024-10-02T10:30:00Z",
  startDate: "2024-10-01",
  daily: [...contributors],
  weekly: [...contributors],
  monthly: [...contributors],
  overall: [...contributors]
}
```

**Contributor Object:**
```javascript
{
  rank: 1,
  username: "contributor",
  prsOpened: 15,
  prsMerged: 10,
  comments: 20
}
```

### 3. Storage Service (`services/storage.js`)

Manages JSON file persistence.

**Key Functions:**
- `loadLeaderboard()`: Reads from data/leaderboard.json
- `saveLeaderboard(data)`: Writes to data/leaderboard.json
- `exists()`: Checks if file exists

**File Structure (data/leaderboard.json):**
```javascript
{
  lastUpdated: "2024-10-02T10:30:00Z",
  startDate: "2024-10-01",
  daily: [...],
  weekly: [...],
  monthly: [...],
  overall: [...]
}
```

**Error Handling:**
- If file doesn't exist on startup, return null (trigger initial fetch)
- If file is corrupted, log error and trigger fresh fetch
- Create data/ directory if it doesn't exist

### 4. Scheduler Service (`services/scheduler.js`)

Manages periodic data refresh.

**Key Functions:**
- `start()`: Begins 30-minute interval
- `refreshData()`: Triggers GitHub fetch, calculation, and saves to JSON

**Implementation:**
```javascript
setInterval(async () => {
  const data = await github.collectActivityData();
  const leaderboards = calculator.calculateLeaderboards(data, startDate);
  await storage.saveLeaderboard(leaderboards);
}, 30 * 60 * 1000);
```

### 5. Express Server (`server.js`)

Main application entry point.

**Startup Flow:**
1. Load configuration from environment variables
2. Check if data/leaderboard.json exists
3. If exists, load cached data
4. If not exists or data is stale (>30min), fetch from GitHub immediately
5. Start 30-minute refresh scheduler
6. Start Express server

**Endpoints:**
- `GET /` - Serves index.html
- `GET /api/leaderboard` - Returns leaderboard data from JSON file
- `GET /api/status` - Returns last update time and start date

**API Implementation:**
```javascript
app.get('/api/leaderboard', async (req, res) => {
  const data = await storage.loadLeaderboard();
  if (!data) {
    return res.status(503).json({ error: 'Data not yet available' });
  }
  res.json(data);
});
```

**Configuration from ENV:**
```javascript
{
  GITHUB_TOKEN: required,
  GITHUB_REPO: required, // format: "owner/repo"
  START_DATE: optional,  // default: "2024-10-01"
  PORT: optional         // default: 3000
}
```

### Frontend Components

### 1. HTML Structure (`public/index.html`)

```html
<div class="container">
  <header>
    <h1>🏆 GitHub Activity Leaderboard</h1>
    <p class="last-updated">Last updated: <span id="timestamp"></span></p>
  </header>
  
  <div class="tabs">
    <button class="tab active" data-period="daily">Daily</button>
    <button class="tab" data-period="weekly">Weekly</button>
    <button class="tab" data-period="monthly">Monthly</button>
    <button class="tab" data-period="overall">Overall</button>
  </div>
  
  <div class="leaderboard-container">
    <table id="leaderboard">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Contributor</th>
          <th>PRs Opened</th>
          <th>PRs Merged</th>
          <th>Comments</th>
        </tr>
      </thead>
      <tbody>
        <!-- Populated by JS -->
      </tbody>
    </table>
  </div>
</div>
```

### 2. Frontend Logic (`public/app.js`)

**Key Functions:**
- `fetchLeaderboard()`: Gets data from API
- `renderLeaderboard(period)`: Displays contributors for selected period
- `switchTab(period)`: Handles tab switching
- `highlightTopThree(row, rank)`: Applies gold/silver/bronze styling

**Auto-refresh:**
```javascript
setInterval(fetchLeaderboard, 30 * 60 * 1000); // Sync with backend
```

### 3. Styling (`public/style.css`)

**Key Features:**
- Responsive design (mobile-first)
- Tab styling with active state
- Top 3 highlighting:
  - Rank 1: Gold background/border
  - Rank 2: Silver background/border
  - Rank 3: Bronze background/border
- Fun, modern design with gradients and shadows
- Smooth transitions

## Data Models

### Leaderboard Response

```javascript
{
  lastUpdated: "2024-10-02T10:30:00Z",
  startDate: "2024-10-01",
  daily: [
    {
      rank: 1,
      username: "contributor1",
      prsOpened: 5,
      prsMerged: 3,
      comments: 7
    }
  ],
  weekly: [...],
  monthly: [...],
  overall: [...]
}
```

### Configuration

```javascript
{
  github: {
    token: process.env.GITHUB_TOKEN,
    repo: process.env.GITHUB_REPO // "owner/repo"
  },
  startDate: process.env.START_DATE || "2024-10-01",
  port: process.env.PORT || 3000
}
```

## Error Handling

### GitHub API Errors

**Rate Limiting:**
- Log warning with rate limit reset time
- Continue serving cached data
- Retry on next scheduled interval

**Authentication Errors:**
- Log error on startup
- Exit with clear error message about GITHUB_TOKEN

**Repository Not Found:**
- Log error on startup
- Exit with clear error message about GITHUB_REPO format

### Network Errors

**Connection Failures:**
- Log error
- Keep serving last successful data
- Retry on next interval (no complex backoff needed for 30min intervals)

**Timeout:**
- Set 30s timeout on API requests
- Log and retry on next interval

### Frontend Errors

**API Fetch Failures:**
- Display friendly error message
- Show "Retry" button
- Keep last successful data visible if available

## Testing Strategy

### Unit Tests

**Calculator Service:**
- Test time range filtering (daily/weekly/monthly/overall)
- Test score aggregation with various activity combinations
- Test ranking with ties (alphabetical ordering)
- Test edge cases (no activity, single contributor)

**GitHub Service:**
- Mock Octokit responses
- Test data extraction and transformation
- Test pagination handling

### Integration Tests

**API Endpoints:**
- Test `/api/leaderboard` returns correct structure
- Test all 4 time periods are present
- Test data consistency

**End-to-End:**
- Mock GitHub API
- Trigger data collection
- Verify all leaderboards calculated correctly
- Verify API serves correct data

### Manual Testing

1. Deploy to Railway with valid config
2. Verify initial data load
3. Check all 4 tabs display correctly
4. Verify top 3 highlighting
5. Test on mobile/tablet/desktop
6. Wait 30 minutes, verify auto-refresh

## Deployment (Railway)

### Environment Variables

```
GITHUB_TOKEN=ghp_xxxxxxxxxxxxx
GITHUB_REPO=owner/repo-name
START_DATE=2024-10-01
PORT=3000
```

### Railway Configuration

**Procfile** (optional):
```
web: node server.js
```

**package.json scripts:**
```json
{
  "scripts": {
    "start": "node server.js"
  }
}
```

### Health Check

Railway will monitor the PORT. Server should respond to HTTP requests on that port.

## Performance Considerations

**GitHub API:**
- Fetch all data once every 30 minutes (not per-request)
- Use pagination for repos with many PRs
- Store results in memory

**Frontend:**
- Minimal JavaScript (no heavy frameworks)
- CSS-only animations
- Lazy load if contributor list is huge (>100)

**Storage:**
- JSON file persists data across restarts
- No need to fetch GitHub on every restart
- File size typically <100KB even with many contributors
- Typical memory usage: <50MB

## Security

**Token Storage:**
- Never expose GITHUB_TOKEN in frontend
- Use environment variables only
- Never log token values

**API Protection:**
- No authentication needed (read-only public data)
- Consider rate limiting if abused

## Visual Design Elements

**Fun Touches:**
- Emoji in title (🏆)
- Gradient backgrounds
- Smooth tab transitions
- Podium-style top 3 (gold/silver/bronze)
- Hover effects on rows
- Loading spinner during refresh
- Celebration animation for #1 rank (optional)

**Color Scheme:**
- Primary: GitHub-inspired (dark mode friendly)
- Gold: #FFD700
- Silver: #C0C0C0
- Bronze: #CD7F32
- Accent: Fun, vibrant colors

