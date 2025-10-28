# How to Test Task 16: Share URL Functionality

## Quick Start

### 1. Start the Server
```bash
node server.js
```

### 2. Open the Application
Open your browser and navigate to:
```
http://localhost:3000
```

### 3. Test Share URL Generation

#### Basic Test
1. Click the **"🔗 Share View"** button
2. Verify the modal opens
3. Check that the URL shows: `http://localhost:3000/?period=daily`
4. Click **"📋 Copy URL"**
5. Verify the button shows "✓ Copied!" with green background
6. Paste the URL in a text editor to confirm it was copied

#### Test with Filters
1. Enter "test" in the search box
2. Uncheck "PRs Opened"
3. Set minimum activity slider to 10
4. Click **"🔗 Share View"**
5. Verify URL contains:
   - `search=test`
   - `filterPRsOpened=false`
   - `minActivity=10`

#### Test with Date Range
1. Switch to "Weekly" tab
2. Select a specific week
3. Click **"🔗 Share View"**
4. Verify URL contains:
   - `period=weekly`
   - `date=YYYY-MM-DD`

#### Test with Sorting
1. Click on "Total" column header
2. Click **"🔗 Share View"**
3. Verify URL contains:
   - `sortBy=total`
   - `sortDir=desc` or `sortDir=asc`

### 4. Test State Restoration

#### Test Period Restoration
1. Open a new tab
2. Navigate to: `http://localhost:3000/?period=monthly`
3. Verify the "Monthly" tab is active
4. Verify the monthly date picker is visible

#### Test Filter Restoration
1. Open a new tab
2. Navigate to:
   ```
   http://localhost:3000/?period=daily&search=john&filterPRsOpened=false&minActivity=5
   ```
3. Verify:
   - Daily tab is active
   - Search box contains "john"
   - "PRs Opened" checkbox is unchecked
   - Minimum activity slider is at 5
   - Filter stats show correct counts

#### Test Sorting Restoration
1. Open a new tab
2. Navigate to:
   ```
   http://localhost:3000/?period=weekly&sortBy=prsMerged&sortDir=desc
   ```
3. Verify:
   - Weekly tab is active
   - "PRs Merged" column shows sort indicator (▼)
   - Table is sorted by PRs Merged in descending order

#### Test Complete State Restoration
1. In the main tab, set up a complex state:
   - Switch to "Overall" tab
   - Enter "test" in search
   - Uncheck "Comments"
   - Set minimum activity to 15
   - Click "Total" column to sort
   - Check "Show All Contributors"
2. Click **"🔗 Share View"** and copy the URL
3. Open a new tab and paste the URL
4. Verify ALL settings are restored exactly

### 5. Test Modal Interactions

#### Close with Button
1. Click **"🔗 Share View"**
2. Click the **"Close"** button
3. Verify modal disappears

#### Close by Clicking Outside
1. Click **"🔗 Share View"**
2. Click on the dark area outside the modal
3. Verify modal disappears

#### Close with Escape Key
1. Click **"🔗 Share View"**
2. Press the **Escape** key
3. Verify modal disappears

### 6. Test Error Handling

#### Invalid Period
Navigate to:
```
http://localhost:3000/?period=invalid
```
Verify:
- App loads without errors
- Default period (daily) is used

#### Invalid Parameters
Navigate to:
```
http://localhost:3000/?minActivity=abc&sortBy=invalid
```
Verify:
- App loads without errors
- Invalid parameters are ignored
- Default values are used

#### Invalid Date
Navigate to:
```
http://localhost:3000/?period=daily&date=invalid-date
```
Verify:
- App loads without errors
- Current date is used

### 7. Test Copy Functionality

#### Modern Browser Test
1. Click **"🔗 Share View"**
2. Click **"📋 Copy URL"**
3. Verify:
   - Button text changes to "✓ Copied!"
   - Button background turns green
   - After 2 seconds, button returns to normal
4. Open a text editor and paste (Ctrl+V or Cmd+V)
5. Verify the URL was copied correctly

#### Manual Copy Test
1. Click **"🔗 Share View"**
2. Click in the URL input field
3. Select all (Ctrl+A or Cmd+A)
4. Copy (Ctrl+C or Cmd+C)
5. Paste in a text editor
6. Verify the URL was copied

### 8. Interactive Test Page

For a more comprehensive test experience, open the interactive test page:

```bash
# Open in your default browser
open TEST_SHARE_URL_FUNCTIONALITY.html

# Or on Linux
xdg-open TEST_SHARE_URL_FUNCTIONALITY.html

# Or manually open the file in your browser
```

This page includes:
- Quick test links for various URL combinations
- Detailed test cases with steps
- Requirements coverage verification
- Implementation checklist

### 9. Automated Verification

Check the implementation files:

```bash
# Verify no syntax errors
node -c public/app.js

# Check for required functions
grep -n "function generateShareURL" public/app.js
grep -n "function loadStateFromURL" public/app.js
grep -n "function initializeExportAndShare" public/app.js
```

### 10. Browser Compatibility Test

Test in multiple browsers:
- ✅ Chrome/Edge
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

### Expected Results Summary

✅ **URL Generation**
- URLs are generated with all current state
- Parameters are properly encoded
- URLs are valid and shareable

✅ **State Restoration**
- All state is restored from URL parameters
- Invalid parameters are handled gracefully
- UI updates correctly after restoration

✅ **Copy Functionality**
- Modern Clipboard API works in supported browsers
- Fallback works in older browsers
- Visual feedback is clear and helpful

✅ **Modal Interactions**
- Modal opens and closes smoothly
- Multiple close methods work
- No JavaScript errors

✅ **Error Handling**
- Invalid parameters don't break the app
- Errors are logged to console
- User-friendly error messages

### Troubleshooting

#### Modal doesn't open
- Check browser console for errors
- Verify `initializeExportAndShare()` is called
- Check that modal HTML exists in index.html

#### Copy doesn't work
- Check if browser supports Clipboard API
- Try the fallback method (select and Ctrl+C)
- Check browser console for errors

#### State not restored from URL
- Check browser console for errors
- Verify `loadStateFromURL()` is called on page load
- Check that URL parameters are properly formatted

#### Server not responding
- Verify server is running: `ps aux | grep "node server.js"`
- Check port 3000 is not in use: `lsof -i :3000`
- Restart server: `node server.js`

### Documentation

For more detailed information, see:
- **TEST_SHARE_URL.md** - Comprehensive test guide with 18 test cases
- **TEST_SHARE_URL_FUNCTIONALITY.html** - Interactive test page
- **TASK_16_VERIFICATION.md** - Complete implementation verification
- **TASK_16_IMPLEMENTATION_SUMMARY.md** - Quick reference summary

### Success Criteria

Task 16 is successfully implemented if:
- ✅ Share button opens modal with generated URL
- ✅ Copy button copies URL to clipboard
- ✅ URL contains all relevant state parameters
- ✅ Opening URL restores complete state
- ✅ Modal can be closed three ways (button, outside, Escape)
- ✅ Invalid parameters are handled gracefully
- ✅ No JavaScript errors in console
- ✅ Works in multiple browsers

### Conclusion

The share URL functionality is fully implemented and ready for use. Follow the tests above to verify all features work correctly. If any issues are found, check the troubleshooting section or review the implementation in `public/app.js`.
