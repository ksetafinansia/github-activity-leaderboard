# Implementation Plan

- [x] 1. Modify backend to include raw data in API response
  - Update services/storage.js to save rawData alongside leaderboards
  - Modify services/scheduler.js to pass raw GitHub data to storage
  - Update GET /api/leaderboard endpoint to include rawData in response
  - Add repository field to leaderboard data structure
  - Test that raw data is correctly saved and served
  - _Requirements: 2.6, 4.7, 4.11_

- [x] 2. Add Chart.js library and create charts HTML structure
  - Add Chart.js CDN link to public/index.html head section
  - Create charts-section div with canvas elements for bar and pie charts
  - Add chart controls (show all contributors toggle)
  - Position charts section between filter panel and table
  - Add CSS for charts-section layout (responsive grid)
  - _Requirements: 3.1, 3.2, 3.5, 3.6_

- [x] 3. Implement filter panel UI and state management
  - Create filter-panel HTML structure with search input, checkboxes, and slider
  - Add filter-stats display for visible/total contributor counts
  - Create state.filters object in app.js to track filter values
  - Implement event listeners for search input, checkboxes, and slider
  - Add "Clear Filters" button with reset functionality
  - Add CSS styling for filter panel (responsive layout)
  - _Requirements: 1.1, 1.2, 1.4, 1.6, 1.8, 1.9_

- [x] 4. Implement client-side filtering logic
  - Create applyFilters() function to filter contributors by search term
  - Add activity type filtering logic (PRs Opened, PRs Merged, Comments)
  - Implement threshold filtering based on total activity
  - Create updateFilterStats() function to show visible/total counts
  - Add debouncing to search filter (300ms delay)
  - Ensure filters persist when switching tabs
  - Test filtering with various combinations
  - _Requirements: 1.3, 1.5, 1.7, 1.10_

- [x] 5. Create date range selector UI components
  - Add date-range-selector HTML structure with period-specific pickers
  - Create date input for daily (type="date")
  - Create week input for weekly (type="week")
  - Create month input for monthly (type="month")
  - Create end date input for overall period
  - Add "Reset" buttons for each date picker
  - Add CSS styling for date range selector
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 6. Implement date range calculation and leaderboard recalculation
  - Create state.dateRanges object to track custom dates per period
  - Implement getDateRangeForPeriod() to calculate start/end dates
  - Create recalculateLeaderboard() function using raw data
  - Implement calculateLeaderboardFromFiltered() to aggregate activities
  - Add date validation (between START_DATE and today)
  - Set min/max attributes on date inputs
  - Ensure date ranges persist when switching tabs
  - Test recalculation with various date ranges
  - _Requirements: 2.6, 2.7, 2.8, 2.9, 2.10_

- [x] 7. Implement Chart.js bar chart for PRs merged
  - Create renderCharts() function to generate charts from contributor data
  - Initialize horizontal bar chart with Chart.js
  - Sort contributors by prsMerged in descending order
  - Display top 10 contributors by default
  - Implement custom tooltip showing all activity types
  - Add chart update logic when filters or date ranges change
  - Destroy and recreate chart on data updates
  - _Requirements: 3.2, 3.3, 3.4, 3.7, 3.8, 3.9, 3.10_

- [x] 8. Implement Chart.js pie chart for merge distribution
  - Create pie chart showing percentage distribution of merges
  - Generate color palette for contributors
  - Calculate percentages for tooltip display
  - Position legend on the right side
  - Update pie chart when filters or date ranges change
  - Implement "Show All Contributors" toggle functionality
  - _Requirements: 3.5, 3.6, 3.7, 3.8, 3.9, 3.10_

- [x] 9. Add total activity column to table
  - Update table HTML to include "Total" column header
  - Modify renderEnhancedTable() to calculate and display total
  - Add total to each row (sum of prsOpened + prsMerged + comments)
  - Style total column with bold text
  - _Requirements: 5.4_

- [x] 10. Implement table sorting functionality
  - Add data-sort attributes to table headers
  - Create state.sorting object to track column and direction
  - Implement applySorting() function for all columns including total
  - Add click event listeners to sortable headers
  - Create updateSortIndicators() to show arrows on active column
  - Toggle sort direction on repeated clicks
  - Test sorting with string and numeric columns
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 11. Add color-coded cells and mini-bars to table
  - Create getActivityLevel() function (low/medium/high based on distribution)
  - Add CSS classes for activity levels with background colors
  - Implement getBarWidth() to calculate mini-bar width percentages
  - Add mini-bar div elements to activity cells
  - Style mini-bars with gradient and positioning
  - Ensure top 3 highlighting is maintained
  - Add hover effect to table rows
  - _Requirements: 5.5, 5.6, 5.7, 5.8_

- [x] 12. Create data transparency panel UI
  - Add data-info-panel HTML structure with toggle button
  - Create collapsible content section with methodology, sources, and summary
  - Add info sections for methodology, API endpoints, data summary
  - Include "Refresh Now" button in panel
  - Add CSS styling for expandable panel with smooth transitions
  - _Requirements: 4.1, 4.2_

- [x] 13. Implement data info panel population logic
  - Create populateDataInfo() function to fill in all info fields
  - Display methodology explanations for PRs Opened, PRs Merged, Comments
  - Show GitHub API endpoints being used
  - Display repository name, start date, last updated timestamp
  - Calculate and display next refresh time (lastUpdated + 30 minutes)
  - Show total PRs, comments, and contributors from rawData
  - Add toggle functionality to expand/collapse panel
  - _Requirements: 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11_

- [x] 14. Implement manual refresh functionality
  - Add click event listener to "Refresh Now" button
  - Call POST /api/admin/refresh endpoint
  - Disable button and show loading state during refresh
  - Wait 5 seconds then call fetchLeaderboard() to get new data
  - Re-enable button after completion
  - Handle errors gracefully with user feedback
  - _Requirements: 4.12_

- [x] 15. Create export functionality (CSV and JSON)
  - Add action-buttons div with Export and Share buttons
  - Create export modal with CSV and JSON options
  - Implement generateCSV() function with headers and data rows
  - Create exportData() function to handle both formats
  - Implement downloadFile() to trigger browser download
  - Include metadata in exports (period, date range, filters, repository)
  - Generate filename with period and timestamp
  - Test CSV and JSON export with filtered data
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.8_

- [x] 16. Implement share URL functionality
  - Create share modal with URL input and copy button
  - Implement generateShareURL() to encode state in URL parameters
  - Include period, filters, date ranges, and sorting in URL
  - Create loadStateFromURL() to restore state on page load
  - Implement copy to clipboard functionality
  - Call loadStateFromURL() on DOMContentLoaded
  - Test URL generation and state restoration
  - _Requirements: 6.5, 6.6, 6.7, 6.8_

- [x] 17. Add responsive design for mobile devices
  - Add media queries for tablet (768px-1024px) and mobile (<768px)
  - Stack charts vertically on tablet and mobile
  - Convert table to card layout on mobile
  - Make filter panel stack vertically on mobile
  - Ensure date pickers work on mobile browsers
  - Test touch interactions for all controls
  - Verify charts are readable on small screens
  - _Requirements: 5.10_

- [x] 18. Implement pagination or virtual scrolling for large datasets
  - Detect when contributor list exceeds 100 items
  - Implement simple pagination with page size of 50
  - Add pagination controls (Previous/Next, page numbers)
  - Update filter stats to show current page range
  - Ensure pagination resets when filters change
  - Test with large datasets (>100 contributors)
  - _Requirements: 5.9_

- [x] 19. Add performance optimizations
  - Implement debouncing for filter changes (300ms)
  - Add debouncing for chart updates
  - Use document fragments for batch table updates
  - Set Chart.js animation to false for large datasets
  - Implement proper chart cleanup (destroy before recreate)
  - Test performance with large contributor lists
  - _Requirements: All (performance)_

- [x] 20. Write integration tests and perform manual testing
  - Test all filter combinations work correctly
  - Verify date range selection and recalculation
  - Test chart updates with filters and date changes
  - Verify table sorting works for all columns
  - Test export functionality (CSV and JSON downloads)
  - Test share URL generation and restoration
  - Verify responsive design on mobile/tablet/desktop
  - Test data info panel displays correct information
  - Verify manual refresh triggers data update
  - Test that all requirements are met
  - _Requirements: All_

