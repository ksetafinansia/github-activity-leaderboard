# Railway Deployment Checklist

This document provides a step-by-step checklist for deploying the GitHub Activity Leaderboard to Railway.

## Pre-Deployment Checklist

- [ ] GitHub Personal Access Token created with `repo` scope
- [ ] Repository name confirmed (format: `owner/repo`)
- [ ] Code pushed to GitHub repository
- [ ] Railway account created

## Deployment Steps

### 1. Create New Railway Project

- [ ] Log in to [Railway](https://railway.app/)
- [ ] Click "New Project"
- [ ] Select "Deploy from GitHub repo"
- [ ] Authorize Railway to access your GitHub account (if first time)
- [ ] Select your repository

### 2. Configure Environment Variables

In the Railway dashboard, navigate to your project → Variables tab and add:

- [ ] `GITHUB_TOKEN` - Your GitHub Personal Access Token
- [ ] `GITHUB_REPO` - Repository in format `owner/repo` (e.g., `facebook/react`)
- [ ] `START_DATE` - (Optional) Start date in `YYYY-MM-DD` format (defaults to `2024-10-01`)

**Note:** Railway automatically sets the `PORT` variable, so you don't need to add it manually.

### 3. Verify Build Configuration

Railway should automatically detect:

- [ ] Node.js runtime
- [ ] `npm install` for dependencies
- [ ] `npm start` as the start command

If not, check that:
- [ ] `package.json` exists in the root directory
- [ ] `start` script is defined in `package.json`
- [ ] `railway.json` is present (optional but recommended)

### 4. Deploy

- [ ] Railway will automatically start the deployment
- [ ] Monitor the build logs for any errors
- [ ] Wait for deployment to complete (usually 2-5 minutes)

### 5. Post-Deployment Verification

- [ ] Visit the Railway-provided URL (e.g., `https://your-app.up.railway.app`)
- [ ] Verify the homepage loads correctly
- [ ] Check all four tabs (Daily, Weekly, Monthly, Overall)
- [ ] Verify data is displayed in the leaderboard
- [ ] Check the "Last updated" timestamp
- [ ] Test the API endpoint: `https://your-app.up.railway.app/api/leaderboard`
- [ ] Test the status endpoint: `https://your-app.up.railway.app/api/status`
- [ ] Verify mobile responsiveness
- [ ] Wait 30 minutes and verify auto-refresh works

## Troubleshooting

### Build Fails

**Check Railway logs for errors:**
- Missing dependencies? Verify `package.json` is correct
- Node version issues? Check `engines` field in `package.json`

### App Crashes on Startup

**Common issues:**
- Missing `GITHUB_TOKEN` environment variable
- Missing `GITHUB_REPO` environment variable
- Invalid `GITHUB_REPO` format (must be `owner/repo`)
- Invalid GitHub token or insufficient permissions

**How to check:**
1. Go to Railway dashboard → Your project → Deployments
2. Click on the latest deployment
3. View the logs for error messages

### No Data Showing

**Possible causes:**
- GitHub API rate limit reached (wait and retry)
- Invalid repository name
- Token doesn't have access to the repository
- Initial data fetch still in progress (wait 1-2 minutes)

**How to debug:**
1. Check Railway logs for GitHub API errors
2. Verify the repository exists and is accessible
3. Test the token manually with GitHub API

### Port Binding Issues

**Railway automatically sets the PORT variable:**
- The app should listen on `process.env.PORT`
- Default is 3000 for local development
- Railway will assign a random port (usually 3000-9000)

**Verify in code:**
```javascript
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

## Monitoring

### Railway Dashboard

Monitor your app's health:
- **Metrics**: CPU, Memory, Network usage
- **Logs**: Real-time application logs
- **Deployments**: History of all deployments

### Application Logs

Key log messages to watch for:
- `Environment validation passed` - Configuration is correct
- `Found existing data` - Using cached data
- `Data is fresh, using cached version` - No fetch needed
- `Fetching fresh data from GitHub` - Updating leaderboard
- `Server running on port X` - Server started successfully
- `Leaderboard data refreshed successfully` - Auto-refresh working

### Health Checks

Railway automatically monitors your app's health by checking if it responds to HTTP requests.

**Manual health check:**
```bash
curl https://your-app.up.railway.app/api/status
```

Expected response:
```json
{
  "lastUpdated": "2024-10-02T10:30:00Z",
  "startDate": "2024-10-01",
  "status": "ok"
}
```

## Updating the Deployment

### Automatic Deployments

Railway automatically redeploys when you push to your GitHub repository:

1. Make changes to your code
2. Commit and push to GitHub
3. Railway detects the changes and redeploys automatically

### Manual Redeploy

If needed, you can manually trigger a redeploy:

1. Go to Railway dashboard → Your project
2. Click on the latest deployment
3. Click "Redeploy"

### Updating Environment Variables

1. Go to Railway dashboard → Your project → Variables
2. Update the variable value
3. Railway will automatically restart the app

## Rollback

If a deployment fails or has issues:

1. Go to Railway dashboard → Your project → Deployments
2. Find a previous successful deployment
3. Click the three dots menu → "Redeploy"

## Cost Considerations

Railway offers:
- **Free tier**: $5 of usage per month
- **Pro plan**: $20/month with $20 of usage included

This app typically uses:
- **Memory**: ~50MB
- **CPU**: Minimal (spikes during 30-minute refresh)
- **Network**: Depends on repository size and activity

**Estimated monthly cost**: Should fit within free tier for most repositories.

## Security Best Practices

- [ ] Never commit `.env` file to Git
- [ ] Use Railway's environment variables for secrets
- [ ] Rotate GitHub token periodically
- [ ] Use a token with minimal required permissions
- [ ] Monitor Railway logs for suspicious activity

## Support

- **Railway Documentation**: https://docs.railway.app/
- **Railway Discord**: https://discord.gg/railway
- **GitHub Issues**: Report bugs in your repository

## Success Criteria

Your deployment is successful when:

✅ App is accessible via Railway URL  
✅ All four leaderboard tabs display data  
✅ Top 3 contributors have gold/silver/bronze styling  
✅ Last updated timestamp is recent  
✅ Auto-refresh works (check after 30 minutes)  
✅ Mobile layout is responsive  
✅ No errors in Railway logs  
✅ API endpoints return valid JSON  

Congratulations! Your GitHub Activity Leaderboard is now live! 🎉
