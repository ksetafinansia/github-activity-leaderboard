# 🏆 GitHub Activity Leaderboard

A fun, lightweight web app that displays GitHub activity leaderboards for a specific repository. The app automatically fetches GitHub data every 30 minutes, calculates contributor scores based on PR activity, and displays a visually appealing leaderboard across different time periods (daily, weekly, monthly, and overall).

## Features

- 📊 **Multiple Time Periods**: View leaderboards for daily, weekly, monthly, and overall activity
- 🔄 **Auto-Refresh**: Data automatically updates every 30 minutes
- 🎨 **Fun Design**: Top 3 contributors highlighted with gold, silver, and bronze styling
- 📱 **Responsive**: Mobile-friendly layout that works on all devices
- 🚀 **Easy Deployment**: Simple Railway deployment with environment variables
- 💾 **Persistent Cache**: JSON file storage for fast loading and data persistence

## Activity Scoring

Contributors are ranked based on:
- **PRs Opened**: Pull requests created by the contributor
- **PRs Merged**: Pull requests merged by the contributor
- **Comments**: Comments made on pull requests

## Prerequisites

- Node.js 14 or higher
- GitHub Personal Access Token with `repo` scope
- (Optional) Railway account for deployment

## Environment Variables

The following environment variables are required:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GITHUB_TOKEN` | ✅ Yes | - | GitHub Personal Access Token with `repo` scope |
| `GITHUB_REPO` | ✅ Yes | - | Repository in format `owner/repo` (e.g., `facebook/react`) |
| `START_DATE` | ❌ No | `2024-10-01` | Start date for overall leaderboard in `YYYY-MM-DD` format |
| `PORT` | ❌ No | `3000` | Port for the web server (Railway sets this automatically) |

### Creating a GitHub Token

1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a descriptive name (e.g., "Leaderboard App")
4. Select the `repo` scope (Full control of private repositories)
5. Click "Generate token"
6. Copy the token immediately (you won't be able to see it again)

## Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd github-activity-leaderboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   
   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   
   Edit `.env` and add your values:
   ```env
   GITHUB_TOKEN=ghp_your_token_here
   GITHUB_REPO=owner/repo-name
   START_DATE=2024-10-01
   PORT=3000
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Access the app**
   
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Railway Deployment

Railway makes it easy to deploy this app with just a few clicks.

### Option 1: Deploy from GitHub (Recommended)

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Create a new project on Railway**
   - Go to [Railway](https://railway.app/)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure environment variables**
   
   In the Railway dashboard, go to your project → Variables and add:
   ```
   GITHUB_TOKEN=ghp_your_token_here
   GITHUB_REPO=owner/repo-name
   START_DATE=2024-10-01
   ```
   
   Note: Railway automatically sets the `PORT` variable, so you don't need to add it.

4. **Deploy**
   
   Railway will automatically:
   - Detect the Node.js app
   - Install dependencies
   - Run `npm start`
   - Assign a public URL

5. **Access your app**
   
   Once deployed, Railway will provide a public URL like:
   ```
   https://your-app-name.up.railway.app
   ```

### Option 2: Deploy with Railway CLI

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway**
   ```bash
   railway login
   ```

3. **Initialize project**
   ```bash
   railway init
   ```

4. **Add environment variables**
   ```bash
   railway variables set GITHUB_TOKEN=ghp_your_token_here
   railway variables set GITHUB_REPO=owner/repo-name
   railway variables set START_DATE=2024-10-01
   ```

5. **Deploy**
   ```bash
   railway up
   ```

### Verifying Deployment

After deployment, verify everything is working:

1. Check the Railway logs for any errors
2. Visit your app URL
3. Verify all four tabs (Daily, Weekly, Monthly, Overall) display data
4. Check that the "Last updated" timestamp is recent
5. Wait 30 minutes and verify auto-refresh is working

## API Endpoints

The app exposes the following API endpoints:

### GET /api/leaderboard

Returns the complete leaderboard data for all time periods.

**Response:**
```json
{
  "lastUpdated": "2024-10-02T10:30:00Z",
  "startDate": "2024-10-01",
  "daily": [
    {
      "rank": 1,
      "username": "contributor1",
      "prsOpened": 5,
      "prsMerged": 3,
      "comments": 7
    }
  ],
  "weekly": [...],
  "monthly": [...],
  "overall": [...]
}
```

### GET /api/status

Returns the current status and last update time.

**Response:**
```json
{
  "lastUpdated": "2024-10-02T10:30:00Z",
  "startDate": "2024-10-01",
  "status": "ok"
}
```

## Project Structure

```
/
├── server.js              # Main Express server
├── services/
│   ├── github.js         # GitHub API client
│   ├── calculator.js     # Score calculation logic
│   ├── storage.js        # JSON file read/write
│   └── scheduler.js      # 30-minute refresh job
├── data/
│   └── leaderboard.json  # Persistent cache (auto-generated)
├── public/
│   ├── index.html        # Main page
│   ├── style.css         # Styling
│   └── app.js            # Frontend logic
├── package.json
├── .env.example          # Example environment variables
└── README.md
```

## How It Works

1. **Startup**: Server validates environment variables and checks for cached data
2. **Initial Load**: If no cache exists or data is stale (>30 minutes), fetches from GitHub
3. **Background Refresh**: Every 30 minutes, fetches latest PR data and recalculates leaderboards
4. **Data Storage**: Results are saved to `data/leaderboard.json` for persistence
5. **API Serving**: Frontend calls `/api/leaderboard` which reads from the JSON file
6. **Time Periods**: Calculator service filters activities by date ranges for each leaderboard

## Troubleshooting

### "GITHUB_TOKEN is required" error

Make sure you've set the `GITHUB_TOKEN` environment variable with a valid GitHub Personal Access Token.

### "GITHUB_REPO must be in format owner/repo" error

Ensure your `GITHUB_REPO` is formatted correctly, e.g., `facebook/react` not just `react`.

### No data showing on the leaderboard

1. Check Railway logs for errors
2. Verify your GitHub token has the correct permissions
3. Ensure the repository name is correct
4. Wait a few moments for initial data fetch to complete

### Rate limit errors

GitHub API has rate limits. With authentication, you get 5,000 requests per hour. The app fetches data every 30 minutes, so this should be sufficient for most repositories.

## Development

### Running in development mode

```bash
npm run dev
```

### Testing locally with different repositories

Simply change the `GITHUB_REPO` in your `.env` file and restart the server.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
