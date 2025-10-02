# Railway 405 Error Fix

## Problem

Railway was returning 405 errors for POST requests to `/api/admin/refresh` because:
1. Railway's Caddy fileserver was intercepting requests before they reached the Node.js app
2. The presence of a `public/` folder made Railway think this was a static site

## Solution

Added `nixpacks.toml` to explicitly configure Railway to:
1. Use Node.js runtime
2. Run `node server.js` directly
3. NOT use static file serving at the edge

## Files Changed

### nixpacks.toml (NEW)
```toml
[phases.setup]
nixPkgs = ["nodejs"]

[phases.install]
cmds = ["npm ci"]

[phases.build]
cmds = []

[start]
cmd = "node server.js"

[variables]
NODE_ENV = "production"
```

### railway.json (UPDATED)
Changed `startCommand` from `npm start` to `node server.js` for consistency.

### .gitignore (FIXED)
Changed `*.json` to specific patterns so `railway.json` and `package.json` are tracked.

## Deployment Steps

1. **Push to GitHub**:
   ```bash
   git push origin main
   ```

2. **Railway will automatically redeploy** with the new configuration

3. **Verify the fix**:
   - Go to Railway dashboard
   - Check deployment logs for:
     ```
     Routes configured:
       POST /api/admin/refresh
     ```
   - Visit `/admin` on your Railway URL
   - Click "Refresh Data Now"
   - Should see success message instead of 405 error

## What Changed

**Before:**
```
Browser → Railway Caddy (static fileserver) → 405 Error
```

**After:**
```
Browser → Railway Proxy → Node.js Express App → Correct Response
```

## Verification

After deployment, check:

1. **Railway Logs** - Should show:
   ```
   Setting up routes...
   Routes configured:
     POST /api/admin/refresh
   Server running on port 3000
   ```

2. **Admin Panel** - Visit `/admin` and click refresh button
   - Should get `200 OK` or `409 Conflict` (if already refreshing)
   - NOT `405 Method Not Allowed`

3. **Browser Console** - Should show successful POST request

## If Still Getting 405

1. Check Railway dashboard → Settings → Deploy
2. Verify "Start Command" is set to `node server.js`
3. Check that `nixpacks.toml` is in the repository
4. Trigger a manual redeploy
5. Check Railway logs for any build errors

## Technical Details

The issue was that Railway's Nixpacks builder detected the `public/` folder and automatically configured Caddy to serve static files. This caused Caddy to handle ALL requests, including POST requests, which it doesn't support (405 Method Not Allowed).

By adding `nixpacks.toml`, we explicitly tell Railway:
- This is a Node.js application
- Run the Node.js server directly
- Don't add static file serving middleware

The Express app itself handles static files via `express.static()`, so we don't need Railway's Caddy to do it.
