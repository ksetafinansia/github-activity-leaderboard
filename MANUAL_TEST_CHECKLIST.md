# Manual Testing Checklist - Task 20

## Overview
This checklist covers all manual testing requirements for the Advanced UI Filtering & Charts feature.

**Tester:** _______________  
**Date:** _______________  
**Browser:** _______________  
**Version:** _______________

---

## Pre-Test Setup

- [ ] Server running on http://localhost:3000
- [ ] Data successfully fetched from GitHub
- [ ] Browser developer console open (F12)
- [ ] No console errors on page load

---

## 1. Filter Combinations Testing

### Basic Filters
- [ ] Search filter works with partial username
- [ ] Search filter is case-insensitive
- [ ] Search filter updates in real-time (300ms debounce)
- [ ] PRs Opened checkbox filters correctly
- [ ] PRs Merged checkbox filters correctly
- [ ] Comments checkbox filters correctly
- [ ] Threshold slider filters correctly
- [ ] Threshold value displays current slider position

### Combined Filters
- [ ] Search + Activity type filters work together
- [ ] Search + Threshold works together
- [ ] All three filter types work together
- [ ] Filter stats show correct "X of Y contributors"
- [ ] Clear Filters button resets all filters
- [ ] Filters persist when switching tabs

### Edge Cases
- [ ] Search with no matches shows "No contributors match"
- [ ] All checkboxes unchecked shows appropriate message
- [ ] Threshold at maximum filters correctly
- [ ] Empty search box shows all contributors

**Notes:** _______________________________________________

---

## 2. Date Range Selection and Recalculation

### Daily Date Picker
- [ ] Date picker opens correctly
- [ ] Can select past dates within valid range
- [ ] Cannot select dates before START_DATE
- [ ] Cannot select future dates
- [ ] Leaderboard recalculates for selected date
- [ ] "Today" button resets to current day
- [ ] Selected date persists when switching tabs

### Weekly Date Picker
- [ ] Week picker opens correctly
- [ ] Can select past weeks
- [ ] Leaderboard shows Monday-Sunday data
- [ ] "This Week" button resets correctly
- [ ] Selected week persists when switching tabs

### Monthly Date Picker
- [ ] Month picker opens correctly
- [ ] Can select past months
- [ ] Leaderboard shows full month data
- [ ] "This Month" button resets correctly
- [ ] Selected month persists when switching tabs

### Overall Date Range
- [ ] Start date displays correctly
- [ ] Can select custom end date
- [ ] Leaderboard calculates from start to end date
- [ ] "Now" button resets to current date
- [ ] Date range persists when switching tabs

### Recalculation Accuracy
- [ ] Activity counts match selected date range
- [ ] Contributors appear/disappear based on date range
- [ ] Charts update to reflect date range
- [ ] Table data is consistent with charts

**Notes:** _______________________________________________

---

## 3. Chart Updates

### Bar Chart
- [ ] Displays horizontal bars
- [ ] Shows top 10 contributors by default
- [ ] Sorted by PRs Merged (descending)
- [ ] Hover shows tooltip with all activity types
- [ ] Tooltip shows: PRs Opened, PRs Merged, Comments, Total
- [ ] Chart updates when filters applied (300ms debounce)
- [ ] Chart updates when date range changes
- [ ] Chart updates when switching tabs

### Pie Chart
- [ ] Shows merge distribution
- [ ] Each contributor has unique color
- [ ] Hover shows count and percentage
- [ ] Legend positioned on right
- [ ] Percentages add up to 100%
- [ ] Chart updates with filters
- [ ] Chart updates with date changes

### Show All Contributors Toggle
- [ ] Checking shows all contributors in charts
- [ ] Unchecking shows top 10 only
- [ ] Both charts update together
- [ ] Toggle state persists when switching tabs

### Chart Performance
- [ ] Charts render without lag
- [ ] Updates are smooth with debouncing
- [ ] No memory leaks when switching tabs
- [ ] Charts properly destroyed and recreated

**Notes:** _______________________________________________

---

## 4. Table Sorting

### Sort Functionality
- [ ] Click Rank header to sort
- [ ] Click Username header to sort (alphabetical)
- [ ] Click PRs Opened header to sort
- [ ] Click PRs Merged header to sort
- [ ] Click Comments header to sort
- [ ] Click Total header to sort

### Sort Behavior
- [ ] First click sorts descending (numeric) or ascending (text)
- [ ] Second click toggles direction
- [ ] Sort indicator (▲/▼) shows on active column
- [ ] Inactive columns show no indicator
- [ ] Sorting works with filtered data
- [ ] Sorting works with paginated data

### Sort Accuracy
- [ ] Numeric sorts are mathematically correct
- [ ] Alphabetical sorts are correct
- [ ] Total column calculates correctly
- [ ] Rank updates based on sort order

**Notes:** _______________________________________________

---

## 5. Export Functionality

### CSV Export
- [ ] Click Export button opens modal
- [ ] Click "Export as CSV" downloads file
- [ ] Filename includes period (e.g., leaderboard-daily-2024-10-02.csv)
- [ ] CSV contains headers: Rank, Username, PRs Opened, PRs Merged, Comments, Total
- [ ] CSV contains only filtered data
- [ ] CSV data matches table display
- [ ] File opens correctly in spreadsheet software

### JSON Export
- [ ] Click "Export as JSON" downloads file
- [ ] Filename includes period and timestamp
- [ ] JSON contains metadata section
- [ ] Metadata includes: period, dateRange, exportDate, repository, filters
- [ ] JSON contains contributors array
- [ ] JSON is valid and parseable
- [ ] Data matches filtered view

### Export Edge Cases
- [ ] Export with filters applied works
- [ ] Export with custom date range works
- [ ] Export with sorting applied works
- [ ] Export with pagination works (exports all filtered, not just page)

**Notes:** _______________________________________________

---

## 6. Share URL Functionality

### URL Generation
- [ ] Click Share button opens modal
- [ ] URL is generated and displayed
- [ ] URL includes period parameter
- [ ] URL includes filter parameters (search, checkboxes, threshold)
- [ ] URL includes date parameter (if custom date selected)
- [ ] URL includes sort parameters (sortBy, sortDir)

### Copy to Clipboard
- [ ] Click "Copy URL" button
- [ ] Success message/alert appears
- [ ] URL is copied to clipboard
- [ ] Pasted URL matches displayed URL

### URL State Restoration
- [ ] Open generated URL in new tab
- [ ] Correct period tab is active
- [ ] Search filter is restored
- [ ] Activity type checkboxes are restored
- [ ] Threshold slider is restored
- [ ] Custom date is restored (if applicable)
- [ ] Sort order is restored
- [ ] Charts reflect restored state
- [ ] Table reflects restored state
- [ ] Filter stats are correct

### Share Edge Cases
- [ ] URL with all filters works
- [ ] URL with no filters works
- [ ] URL with special characters in search works
- [ ] URL state loads before data fetch completes

**Notes:** _______________________________________________

---

## 7. Responsive Design

### Desktop (>1024px)
- [ ] Charts display side-by-side
- [ ] Table displays normally
- [ ] Filter panel horizontal layout
- [ ] All controls easily accessible
- [ ] No horizontal scrolling
- [ ] Text is readable

### Tablet (768px-1024px)
- [ ] Charts stack vertically
- [ ] Table remains as table
- [ ] Filter panel adjusts layout
- [ ] Date pickers functional
- [ ] Touch interactions work
- [ ] No horizontal scrolling

### Mobile (<768px)
- [ ] Charts stack vertically, full width
- [ ] Table converts to card layout
- [ ] Cards show all data
- [ ] Filter panel stacks vertically
- [ ] Date pickers work (native mobile UI)
- [ ] Touch interactions smooth
- [ ] No horizontal scrolling
- [ ] Text is readable
- [ ] Buttons are touch-friendly

### Responsive Testing
- [ ] Test at 1920px width
- [ ] Test at 1024px width
- [ ] Test at 768px width
- [ ] Test at 375px width (iPhone)
- [ ] Test at 320px width (small phone)
- [ ] Test landscape orientation on mobile
- [ ] Test portrait orientation on mobile

**Notes:** _______________________________________________

---

## 8. Data Info Panel

### Panel Display
- [ ] "Data Collection Info" button visible
- [ ] Click button expands panel
- [ ] Arrow icon changes (▼ to ▲)
- [ ] Panel collapses when clicked again
- [ ] Smooth animation on expand/collapse

### Methodology Section
- [ ] PRs Opened explanation present and clear
- [ ] PRs Merged explanation present and clear
- [ ] Comments explanation present and clear

### Data Sources Section
- [ ] Repository name displayed correctly
- [ ] Start date displayed correctly
- [ ] Last updated timestamp displayed correctly
- [ ] Next refresh time displayed correctly (last updated + 30 min)

### API Endpoints Section
- [ ] Pull requests endpoint shown
- [ ] PR comments endpoint shown
- [ ] Issue comments endpoint shown
- [ ] Endpoints formatted as code

### Data Summary Section
- [ ] Total PRs count displayed
- [ ] Total comments count displayed
- [ ] Total contributors count displayed
- [ ] Numbers are accurate

### Manual Refresh
- [ ] Click "Refresh Data Now" button
- [ ] Button shows loading state ("⏳ Refreshing...")
- [ ] Button is disabled during refresh
- [ ] After 5 seconds, data reloads
- [ ] Button returns to normal state
- [ ] Leaderboard updates with new data
- [ ] No errors in console

**Notes:** _______________________________________________

---

## 9. Pagination

### Pagination Display
- [ ] Pagination hidden when ≤100 contributors
- [ ] Pagination shows when >100 contributors
- [ ] Page size is 50 items
- [ ] Current page highlighted
- [ ] Previous button disabled on page 1
- [ ] Next button disabled on last page

### Navigation
- [ ] Click Next button goes to next page
- [ ] Click Previous button goes to previous page
- [ ] Click page number buttons work
- [ ] Ellipsis (...) shows for many pages
- [ ] First and last page always visible

### Pagination Behavior
- [ ] Filter stats show page range (e.g., "1-50 of 150")
- [ ] Applying filters resets to page 1
- [ ] Pagination recalculates with filters
- [ ] Sorting works within paginated view
- [ ] Rank numbers continue across pages (51, 52, etc.)
- [ ] Top 3 highlighting works across pages

**Notes:** _______________________________________________

---

## 10. Performance

### Load Performance
- [ ] Page loads in <3 seconds
- [ ] Data fetches without errors
- [ ] Charts render without lag
- [ ] Table renders smoothly

### Filter Performance
- [ ] Search filter debounces (300ms)
- [ ] No lag when typing in search
- [ ] Threshold slider smooth
- [ ] Checkbox changes instant

### Chart Performance
- [ ] Chart updates debounced (300ms)
- [ ] No lag when updating charts
- [ ] Charts animate smoothly
- [ ] No memory leaks

### Large Dataset Performance
- [ ] Test with 200+ contributors
- [ ] Filtering remains fast
- [ ] Sorting remains fast
- [ ] Charts render without delay
- [ ] Pagination helps performance
- [ ] No browser freezing

### Memory Management
- [ ] No memory leaks when switching tabs
- [ ] Charts properly destroyed
- [ ] Event listeners cleaned up
- [ ] Browser memory stable

**Notes:** _______________________________________________

---

## 11. Integration Tests (Combined Features)

### Test Scenario 1: Full Workflow
- [ ] Select Weekly tab
- [ ] Select custom week (2 weeks ago)
- [ ] Apply search filter
- [ ] Uncheck "Comments"
- [ ] Set threshold to 5
- [ ] Sort by "PRs Merged" descending
- [ ] Verify charts update
- [ ] Export as CSV
- [ ] Verify export matches view
- [ ] Generate share URL
- [ ] Open URL in new tab
- [ ] Verify exact state restored

### Test Scenario 2: Filter + Pagination
- [ ] Load dataset with >100 contributors
- [ ] Navigate to page 3
- [ ] Apply search filter
- [ ] Verify pagination resets to page 1
- [ ] Verify page count updates
- [ ] Sort by Total
- [ ] Verify pagination recalculates

### Test Scenario 3: Date Range + Export
- [ ] Select Monthly tab
- [ ] Select past month
- [ ] Verify recalculation
- [ ] Apply filters
- [ ] Export as JSON
- [ ] Verify JSON contains correct date range
- [ ] Verify data matches filtered view

### Test Scenario 4: All Features Combined
- [ ] Select custom date range
- [ ] Apply all filter types
- [ ] Sort by column
- [ ] Toggle "Show All Contributors"
- [ ] Navigate pagination (if applicable)
- [ ] Export data
- [ ] Generate share URL
- [ ] Verify no conflicts
- [ ] Verify no console errors
- [ ] Verify performance remains good

**Notes:** _______________________________________________

---

## 12. Requirements Verification

### Requirement 1: Advanced Filtering System
- [ ] 1.1 - Filter panel displayed ✓
- [ ] 1.2 - Search box filters by username ✓
- [ ] 1.3 - Real-time filtering ✓
- [ ] 1.4 - Activity type checkboxes ✓
- [ ] 1.5 - Activity type filtering works ✓
- [ ] 1.6 - Threshold slider present ✓
- [ ] 1.7 - Threshold filtering works ✓
- [ ] 1.8 - Visible/total count displayed ✓
- [ ] 1.9 - Clear Filters button works ✓
- [ ] 1.10 - Filters persist across tabs ✓

### Requirement 2: Custom Date Range Selection
- [ ] 2.1 - Date range selector displayed ✓
- [ ] 2.2 - Daily date picker works ✓
- [ ] 2.3 - Weekly date picker works ✓
- [ ] 2.4 - Monthly date picker works ✓
- [ ] 2.5 - Overall date range works ✓
- [ ] 2.6 - Leaderboard recalculates ✓
- [ ] 2.7 - Date validation works ✓
- [ ] 2.8 - Selected range displayed ✓
- [ ] 2.9 - Date ranges persist per tab ✓
- [ ] 2.10 - Defaults to current period ✓

### Requirement 3: Merge Summary Charts
- [ ] 3.1 - Chart section displayed ✓
- [ ] 3.2 - Bar chart shows PRs merged ✓
- [ ] 3.3 - Sorted by PRs merged ✓
- [ ] 3.4 - Top 10 by default ✓
- [ ] 3.5 - Toggle for all contributors ✓
- [ ] 3.6 - Pie chart shows distribution ✓
- [ ] 3.7 - Tooltips show details ✓
- [ ] 3.8 - Charts update with filters ✓
- [ ] 3.9 - Charts update with periods ✓
- [ ] 3.10 - Charts update with dates ✓

### Requirement 4: Data Transparency
- [ ] 4.1 - Data Info section displayed ✓
- [ ] 4.2 - Section expandable ✓
- [ ] 4.3 - PRs Opened explained ✓
- [ ] 4.4 - PRs Merged explained ✓
- [ ] 4.5 - Comments explained ✓
- [ ] 4.6 - API endpoints shown ✓
- [ ] 4.7 - Repository shown ✓
- [ ] 4.8 - Start date shown ✓
- [ ] 4.9 - Last updated shown ✓
- [ ] 4.10 - Next refresh shown ✓
- [ ] 4.11 - Totals shown ✓
- [ ] 4.12 - Refresh button works ✓

### Requirement 5: Enhanced Table
- [ ] 5.1 - Headers sortable ✓
- [ ] 5.2 - Sort direction toggles ✓
- [ ] 5.3 - Sort indicator shown ✓
- [ ] 5.4 - Total column present ✓
- [ ] 5.5 - Color-coded cells ✓
- [ ] 5.6 - Activity levels indicated ✓
- [ ] 5.7 - Mini-bars visualize values ✓
- [ ] 5.8 - Hover and top 3 highlighting ✓
- [ ] 5.9 - Pagination for large datasets ✓
- [ ] 5.10 - Responsive design ✓

### Requirement 6: Export and Share
- [ ] 6.1 - Export button present ✓
- [ ] 6.2 - CSV and JSON options ✓
- [ ] 6.3 - Exports filtered data ✓
- [ ] 6.4 - Filename includes period ✓
- [ ] 6.5 - Share button present ✓
- [ ] 6.6 - Share URL generated ✓
- [ ] 6.7 - URL restores view ✓
- [ ] 6.8 - Metadata included ✓

---

## Final Verification

### Console Checks
- [ ] No JavaScript errors in console
- [ ] No network errors
- [ ] No 404 errors
- [ ] No CORS errors

### Browser Compatibility
- [ ] Chrome/Edge (tested)
- [ ] Firefox (tested)
- [ ] Safari (tested)
- [ ] Mobile browsers (tested)

### Accessibility
- [ ] All inputs have labels
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] ARIA labels present where needed

### Overall Quality
- [ ] All features work as expected
- [ ] No bugs found
- [ ] Performance is acceptable
- [ ] User experience is smooth
- [ ] Documentation is accurate

---

## Issues Found

| # | Issue Description | Severity | Steps to Reproduce | Status |
|---|-------------------|----------|-------------------|--------|
| 1 |                   |          |                   |        |
| 2 |                   |          |                   |        |
| 3 |                   |          |                   |        |

---

## Test Summary

**Total Tests:** _______  
**Passed:** _______  
**Failed:** _______  
**Pass Rate:** _______%

**Overall Status:** ☐ PASS ☐ FAIL

**Tester Signature:** _______________  
**Date Completed:** _______________

**Notes:**
