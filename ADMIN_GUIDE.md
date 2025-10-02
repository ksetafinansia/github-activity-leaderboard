# Admin Panel Guide

## Access

Visit `/admin` on your deployment URL:
- Local: `http://localhost:3000/admin`
- Railway: `https://your-app.up.railway.app/admin`

## Features

### 1. Manual Refresh Button
- Click "🔄 Refresh Data Now" to manually trigger a GitHub data fetch
- Button shows "⏳ Refreshing..." while in progress
- Auto-disables to prevent duplicate refreshes

### 2. System Information
- **Node Version**: Runtime version
- **Platform**: Operating system
- **Environment**: Detects Railway vs Local
- **Uptime**: How long the server has been running

### 3. Configuration
- **Repository**: GitHub repo being tracked
- **Start Date**: Beginning date for overall leaderboard
- **Port**: Server port
- **GitHub Token**: Verification that token is configured (shows prefix)

### 4. Data Status
- **Data File Status**: Whether leaderboard.json exists
- **Last Updated**: Timestamp of last data fetch
- **Data Age**: How old the current data is
- **Refresh Status**: Whether data is currently being fetched
- **Contributor Counts**: Number of contributors in each time period

### 5. Real-time Logs
- Last 100 log entries
- Color-coded by level (INFO/ERROR/WARN)
- Auto-refreshes every 5 seconds
- Shows all server operations including:
  - Server startup
  - Data fetches
  - API requests
  - Errors with details

## API Endpoints

### GET /api/admin/info
Returns complete system information, configuration, and data status.

**Response:**
```json
{
  "environment": {
    "nodeVersion": "v22.15.0",
    "platform": "linux",
    "isRailway": true,
    "uptime": 123.45
  },
  "config": {
    "repo": "owner/repo",
    "startDate": "2024-10-01",
    "port": "3000",
    "tokenConfigured": true,
    "tokenPrefix": "github_pat..."
  },
  "data": {
    "fileExists": true,
    "lastUpdated": "2025-10-02T05:08:31.378Z",
    "dataAge": "15.2 minutes",
    "dailyCount": 7,
    "weeklyCount": 8,
    "monthlyCount": 8,
    "overallCount": 12
  },
  "scheduler": {
    "isRefreshing": false
  }
}
```

### GET /api/admin/logs
Returns recent log entries.

**Response:**
```json
{
  "logs": [
    {
      "timestamp": "2025-10-02T05:48:20.152Z",
      "level": "info",
      "message": "Starting GitHub Activity Leaderboard Server",
      "data": null
    }
  ]
}
```

### POST /api/admin/refresh
Manually triggers a data refresh from GitHub.

**Response:**
```json
{
  "message": "Refresh started",
  "status": "in_progress"
}
```

**Error Responses:**
- `409 Conflict`: Refresh already in progress
- `500 Internal Server Error`: Scheduler not initialized

## Troubleshooting on Railway

### Issue: "Data not yet available"
**Check:**
1. Look at logs for GitHub API errors
2. Verify token is configured (check Configuration section)
3. Check if refresh is in progress (Data Status section)
4. Click "Refresh Data Now" to manually trigger

**Common Causes:**
- GitHub token not set in Railway environment variables
- Token doesn't have `repo` scope
- GitHub API rate limit exceeded
- Repository name incorrect

### Issue: "Refresh already in progress" for too long
**Check:**
1. Look at logs for errors during fetch
2. Check if GitHub API is responding
3. Verify repository exists and is accessible

**Solution:**
- Wait for current refresh to complete or timeout
- Check logs for specific error messages
- Restart the Railway service if stuck

### Issue: Data file doesn't exist
**Check:**
1. Railway has ephemeral filesystem - this is normal on first start
2. Check if refresh is in progress
3. Look for errors in logs

**Solution:**
- Click "Refresh Data Now"
- Wait 1-2 minutes for initial data fetch
- Refresh the page

### Issue: 405 Method Not Allowed on refresh
**Check:**
1. Verify you're using POST method
2. Check CORS headers in browser console
3. Look at server logs for route setup

**Solution:**
- This should be fixed in latest version
- Verify latest code is deployed
- Check Railway deployment logs

## Monitoring

The admin panel auto-refreshes every 5 seconds, so you can:
1. Leave it open while debugging
2. Watch logs in real-time
3. Monitor refresh progress
4. See errors as they happen

## Security Note

⚠️ **This admin panel has no authentication!**

It's intended for temporary debugging during development/deployment. Consider:
- Removing it after deployment is stable
- Adding authentication if keeping it
- Not exposing sensitive information in logs

## Removing the Admin Panel

When you're ready to remove it:

1. Delete `/admin` route from `server.js`
2. Delete `/api/admin/*` routes from `server.js`
3. Delete `public/admin.html`
4. Remove `adminLogs` array and `addLog` function
5. Revert console.log statements back to normal

Or simply keep it but add basic authentication.
