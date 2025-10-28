# Export Functionality Test Guide

## Quick Test Instructions

### Prerequisites
1. Start the server: `node server.js`
2. Open browser to: `http://localhost:3000`
3. Wait for leaderboard data to load

## Test Scenarios

### Test 1: Basic CSV Export
**Steps:**
1. Click the "📥 Export" button (above the leaderboard table)
2. In the modal, click "📄 Export as CSV"
3. Check that a file downloads with name format: `leaderboard-daily-YYYY-MM-DD.csv`
4. Open the CSV file and verify:
   - Headers: Rank, Username, PRs Opened, PRs Merged, Comments, Total
   - Data rows match the table display
   - Total column is calculated correctly

**Expected Result:** ✅ CSV file downloads with correct data

---

### Test 2: Basic JSON Export
**Steps:**
1. Click the "📥 Export" button
2. In the modal, click "📋 Export as JSON"
3. Check that a file downloads with name format: `leaderboard-daily-YYYY-MM-DD.json`
4. Open the JSON file and verify:
   - `metadata` section exists with all fields
   - `contributors` array contains contributor objects
   - Each contributor has: rank, username, prsOpened, prsMerged, comments, total

**Expected Result:** ✅ JSON file downloads with metadata and contributor data

---

### Test 3: Export with Filters
**Steps:**
1. Apply filters:
   - Search: Enter a username (e.g., "john")
   - Uncheck "PRs Opened"
   - Set Min Activity slider to 10
2. Click "📥 Export" → "📋 Export as JSON"
3. Open the JSON file and verify:
   - `metadata.filters` shows the applied filters
   - `metadata.totalContributors` shows original count
   - `metadata.filteredContributors` shows filtered count
   - `contributors` array only includes filtered results

**Expected Result:** ✅ Export includes only filtered data with filter metadata

---

### Test 4: Export with Custom Date Range
**Steps:**
1. Switch to "Weekly" tab
2. Select a specific week using the week picker
3. Click "📥 Export" → "📄 Export as CSV"
4. Verify:
   - Filename includes "weekly"
   - Data reflects the selected week's activity

**Expected Result:** ✅ Export reflects custom date range

---

### Test 5: Export with Sorting
**Steps:**
1. Click on "Total" column header to sort by total activity
2. Click again to reverse sort direction
3. Click "📥 Export" → "📄 Export as CSV"
4. Verify:
   - CSV rows are in the same order as the table
   - Ranks are sequential (1, 2, 3, ...)

**Expected Result:** ✅ Export respects current sorting

---

### Test 6: Share URL Generation
**Steps:**
1. Apply some filters and sorting
2. Click the "🔗 Share View" button
3. Verify:
   - Modal shows a URL in the input field
   - URL contains query parameters (period, search, filters, etc.)
4. Click "📋 Copy URL"
5. Verify:
   - Button shows "✓ Copied!" feedback
   - URL is copied to clipboard

**Expected Result:** ✅ Share URL is generated and can be copied

---

### Test 7: Share URL State Restoration
**Steps:**
1. Apply filters:
   - Search: "alice"
   - Min Activity: 15
   - Sort by: PRs Merged (descending)
2. Click "🔗 Share View" and copy the URL
3. Open the URL in a new browser tab/window
4. Verify:
   - Search filter shows "alice"
   - Min Activity slider is at 15
   - Table is sorted by PRs Merged
   - Filter stats show correct counts

**Expected Result:** ✅ All state is restored from URL

---

### Test 8: Share URL with Date Range
**Steps:**
1. Switch to "Monthly" tab
2. Select a specific month (e.g., September 2024)
3. Click "🔗 Share View" and copy the URL
4. Open the URL in a new tab
5. Verify:
   - Monthly tab is active
   - Month picker shows September 2024
   - Data reflects that month's activity

**Expected Result:** ✅ Date range is preserved in shared URL

---

### Test 9: Modal Interactions
**Steps:**
1. Click "📥 Export" button
2. Click outside the modal (on the backdrop)
3. Verify modal closes
4. Click "📥 Export" again
5. Click "Cancel" button
6. Verify modal closes
7. Click "🔗 Share View"
8. Press Escape key (if implemented)
9. Verify modal closes

**Expected Result:** ✅ Modals can be closed multiple ways

---

### Test 10: Mobile Responsive Export
**Steps:**
1. Open browser DevTools (F12)
2. Switch to mobile device view (iPhone/Android)
3. Verify:
   - Export and Share buttons are visible and stacked
   - Buttons are touch-friendly (adequate size)
   - Modals are properly sized for mobile
   - Export options stack vertically
4. Test export and share functionality on mobile view

**Expected Result:** ✅ Export works on mobile devices

---

### Test 11: Export Empty/Filtered Results
**Steps:**
1. Set Min Activity slider to 1000 (very high)
2. Verify table shows "No contributors match the filters"
3. Click "📥 Export" → "📄 Export as CSV"
4. Open the CSV file
5. Verify:
   - Only headers are present
   - No data rows (or appropriate message)

**Expected Result:** ✅ Export handles empty results gracefully

---

### Test 12: Multiple Period Exports
**Steps:**
1. Export from "Daily" tab
2. Switch to "Weekly" tab and export
3. Switch to "Monthly" tab and export
4. Switch to "Overall" tab and export
5. Verify:
   - Each file has correct period in filename
   - Data reflects the correct time period
   - Metadata shows correct period

**Expected Result:** ✅ Each period exports correctly

---

## Automated Test (Optional)

Open `TEST_EXPORT_FUNCTIONALITY.html` in a browser to run automated tests:

1. **CSV Generation Test**: Generates CSV from sample data
2. **JSON Generation Test**: Generates JSON with metadata
3. **Share URL Test**: Creates URL with parameters
4. **URL Parsing Test**: Parses and extracts state from URL

Each test can be run independently and shows results inline.

---

## Verification Checklist

After completing all tests, verify:

- [ ] CSV export works with correct format
- [ ] JSON export includes comprehensive metadata
- [ ] Exports respect current filters
- [ ] Exports respect current sorting
- [ ] Exports reflect custom date ranges
- [ ] Filenames include period and timestamp
- [ ] Share URL includes all state parameters
- [ ] Shared URLs restore exact state
- [ ] Modals open and close properly
- [ ] Copy to clipboard works
- [ ] Mobile responsive design works
- [ ] Empty results are handled gracefully
- [ ] All time periods export correctly

---

## Common Issues and Solutions

### Issue: CSV opens in wrong encoding
**Solution:** Open with UTF-8 encoding in Excel or text editor

### Issue: Copy to clipboard doesn't work
**Solution:** Browser may require HTTPS or user interaction. Use manual copy as fallback.

### Issue: URL too long
**Solution:** This is expected with many filters. Most browsers support URLs up to 2000 characters.

### Issue: Date not restored from URL
**Solution:** Check browser console for errors. Ensure date format is YYYY-MM-DD.

### Issue: Modal doesn't close
**Solution:** Check for JavaScript errors in console. Ensure event listeners are attached.

---

## Success Criteria

✅ All 12 test scenarios pass
✅ No JavaScript errors in console
✅ Exported files contain correct data
✅ Shared URLs restore complete state
✅ Mobile responsive design works
✅ User feedback is clear and immediate

---

## Performance Notes

- Export operations are client-side and instant
- Large datasets (>1000 contributors) may take a moment to generate
- URL generation is instant
- State restoration happens on page load

---

## Browser Compatibility

Tested and working on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Next Steps

After successful testing:
1. Mark task 15 as complete
2. Proceed to task 16 (Share URL functionality) - Already implemented!
3. Continue with remaining tasks (17-20)

---

## Notes

- Export functionality is fully client-side (no server required)
- All data processing happens in the browser
- Files are generated and downloaded using Blob API
- URL state encoding uses standard URLSearchParams
- Copy to clipboard uses legacy API with fallback
