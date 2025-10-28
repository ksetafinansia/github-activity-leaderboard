# Share URL Functionality Test Guide

## Task 16: Share URL Functionality

This document provides test cases to verify the share URL functionality implementation.

## Test Cases

### 1. Generate Share URL with Default State
**Steps:**
1. Open the leaderboard in a browser
2. Click the "🔗 Share View" button
3. Verify the share modal opens
4. Check that the URL in the input field contains the current period

**Expected Result:**
- Modal opens successfully
- URL contains `?period=daily` (or current period)
- URL is properly formatted

### 2. Generate Share URL with Filters Applied
**Steps:**
1. Apply various filters:
   - Enter "test" in the search box
   - Uncheck "PRs Opened"
   - Set minimum activity threshold to 5
2. Click "🔗 Share View"
3. Verify the URL contains filter parameters

**Expected Result:**
- URL contains `search=test`
- URL contains `filterPRsOpened=false`
- URL contains `minActivity=5`
- URL contains `filterPRsMerged=true` and `filterComments=true`

### 3. Generate Share URL with Custom Date Range
**Steps:**
1. Switch to "Weekly" tab
2. Select a specific week using the week picker
3. Click "🔗 Share View"
4. Verify the URL contains the date parameter

**Expected Result:**
- URL contains `period=weekly`
- URL contains `date=YYYY-MM-DD` with the selected date

### 4. Generate Share URL with Sorting
**Steps:**
1. Click on "Total" column header to sort by total activity
2. Click again to reverse sort direction
3. Click "🔗 Share View"
4. Verify the URL contains sorting parameters

**Expected Result:**
- URL contains `sortBy=total`
- URL contains `sortDir=asc` or `sortDir=desc`

### 5. Generate Share URL with All Contributors Toggle
**Steps:**
1. Check the "Show All Contributors" checkbox in the charts section
2. Click "🔗 Share View"
3. Verify the URL contains the showAll parameter

**Expected Result:**
- URL contains `showAll=true`

### 6. Copy URL to Clipboard (Modern Browser)
**Steps:**
1. Click "🔗 Share View"
2. Click "📋 Copy URL" button
3. Verify the button shows success feedback
4. Paste the URL in a text editor

**Expected Result:**
- Button text changes to "✓ Copied!"
- Button background turns green
- After 2 seconds, button returns to original state
- Pasted URL matches the URL in the input field

### 7. Load State from Shared URL
**Steps:**
1. Generate a share URL with filters and custom settings
2. Copy the URL
3. Open a new browser tab/window
4. Paste and navigate to the copied URL
5. Verify all state is restored

**Expected Result:**
- Period tab matches the URL parameter
- All filters are applied as specified in URL
- Date range is set correctly
- Sorting is applied
- Charts toggle state is restored
- Table displays filtered and sorted data

### 8. Load State from URL - Period Parameter
**Steps:**
1. Manually create URL: `http://localhost:3000/?period=monthly`
2. Navigate to this URL
3. Verify the Monthly tab is active

**Expected Result:**
- Monthly tab is selected and highlighted
- Monthly date picker is visible
- Monthly leaderboard data is displayed

### 9. Load State from URL - Multiple Filters
**Steps:**
1. Create URL with multiple filters:
   ```
   http://localhost:3000/?period=overall&search=john&filterPRsOpened=false&minActivity=10&sortBy=prsMerged&sortDir=desc
   ```
2. Navigate to this URL
3. Verify all filters are applied

**Expected Result:**
- Overall tab is active
- Search box contains "john"
- "PRs Opened" checkbox is unchecked
- Minimum activity slider is set to 10
- Table is sorted by "PRs Merged" in descending order
- Filter stats show correct counts

### 10. Load State from URL - Date Range
**Steps:**
1. Create URL with date parameter:
   ```
   http://localhost:3000/?period=daily&date=2024-10-15
   ```
2. Navigate to this URL
3. Verify the date picker shows the specified date

**Expected Result:**
- Daily tab is active
- Date picker input shows "2024-10-15"
- Leaderboard shows data for that specific date

### 11. Close Modal with Close Button
**Steps:**
1. Click "🔗 Share View"
2. Click the "Close" button
3. Verify modal closes

**Expected Result:**
- Modal disappears
- Can interact with page normally

### 12. Close Modal by Clicking Outside
**Steps:**
1. Click "🔗 Share View"
2. Click outside the modal (on the dark overlay)
3. Verify modal closes

**Expected Result:**
- Modal disappears when clicking outside

### 13. Close Modal with Escape Key
**Steps:**
1. Click "🔗 Share View"
2. Press the Escape key
3. Verify modal closes

**Expected Result:**
- Modal disappears when pressing Escape

### 14. Share URL Persistence Across Tab Switches
**Steps:**
1. Apply filters on Daily tab
2. Switch to Weekly tab
3. Apply different filters
4. Generate share URL
5. Verify URL reflects Weekly tab state

**Expected Result:**
- URL contains `period=weekly`
- URL contains filters from Weekly tab, not Daily

### 15. Share URL with Overall Period End Date
**Steps:**
1. Switch to Overall tab
2. Select a custom end date
3. Click "🔗 Share View"
4. Verify URL contains endDate parameter

**Expected Result:**
- URL contains `period=overall`
- URL contains `endDate=YYYY-MM-DD`

### 16. Invalid URL Parameters Handling
**Steps:**
1. Navigate to URL with invalid parameters:
   ```
   http://localhost:3000/?period=invalid&minActivity=abc&sortBy=invalid
   ```
2. Verify the app handles invalid parameters gracefully

**Expected Result:**
- App loads without errors
- Invalid parameters are ignored
- Default values are used for invalid parameters
- App remains functional

### 17. URL Parameter Validation - Date Range
**Steps:**
1. Navigate to URL with invalid date:
   ```
   http://localhost:3000/?period=daily&date=invalid-date
   ```
2. Verify the app handles invalid date gracefully

**Expected Result:**
- App loads without errors
- Invalid date is ignored
- Current date is used instead
- Date picker shows current date

### 18. Share URL Length Test
**Steps:**
1. Apply maximum filters (search term, all filters, custom date, sorting)
2. Generate share URL
3. Verify URL is not excessively long
4. Test that the URL works when copied and pasted

**Expected Result:**
- URL is reasonably sized (< 500 characters)
- URL works when shared
- All state is preserved

## Requirements Coverage

This implementation covers the following requirements:

- **Requirement 6.5**: Generate URL with current filter and date range parameters ✓
- **Requirement 6.6**: Restore exact view when URL is opened ✓
- **Requirement 6.7**: Include period, filters, date ranges, and sorting in URL ✓
- **Requirement 6.8**: Include metadata (export date, repository, date range) ✓

## Implementation Checklist

- [x] Create share modal with URL input and copy button
- [x] Implement generateShareURL() to encode state in URL parameters
- [x] Include period in URL
- [x] Include filters (search, activity types, threshold) in URL
- [x] Include date ranges in URL
- [x] Include sorting in URL
- [x] Include charts toggle in URL
- [x] Create loadStateFromURL() to restore state on page load
- [x] Implement copy to clipboard functionality (modern API + fallback)
- [x] Call loadStateFromURL() on DOMContentLoaded
- [x] Apply loaded state after data fetch
- [x] Handle invalid URL parameters gracefully
- [x] Close modal with close button
- [x] Close modal by clicking outside
- [x] Close modal with Escape key
- [x] Visual feedback for successful copy

## Notes

- The implementation uses the modern Clipboard API (`navigator.clipboard.writeText`) with a fallback to `document.execCommand('copy')` for older browsers
- URL parameters are validated before being applied to prevent errors
- State is loaded from URL before initializing components
- State is applied after data is fetched to ensure proper rendering
- The share URL includes all relevant state for complete view restoration
