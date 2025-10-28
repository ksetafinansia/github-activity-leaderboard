// Global state
let leaderboardData = null;
let currentPeriod = 'daily';

// Filter state
const state = {
    filters: {
        searchTerm: '',
        activityTypes: {
            prsOpened: true,
            prsMerged: true,
            comments: true
        },
        minActivityThreshold: 0
    },
    dateRanges: {
        daily: null,      // Date object or null for "today"
        weekly: null,     // Date object or null for "this week"
        monthly: null,    // Date object or null for "this month"
        overall: {
            start: null,  // Uses configured START_DATE
            end: null     // null for "now"
        }
    },
    sorting: {
        column: 'total',
        direction: 'desc'
    },
    charts: {
        showAllContributors: false  // false = top 10, true = all
    },
    pagination: {
        currentPage: 1,
        pageSize: 50,
        enabled: false  // Only enable when > 100 items
    }
};

// Chart instances
let barChart = null;
let pieChart = null;

// Performance optimization: Debounce timers
let filterDebounceTimer = null;
let chartDebounceTimer = null;

// DOM elements
const timestampEl = document.getElementById('timestamp');
const loadingEl = document.getElementById('loading');
const leaderboardContainer = document.getElementById('leaderboard-container');
const leaderboardBody = document.getElementById('leaderboard-body');
const tabs = document.querySelectorAll('.tab');

// Date picker DOM elements
const dailyDateEl = document.getElementById('daily-date');
const weeklyDateEl = document.getElementById('weekly-date');
const monthlyDateEl = document.getElementById('monthly-date');
const overallEndDateEl = document.getElementById('overall-end-date');
const overallStartDateEl = document.getElementById('overall-start-date');
const resetDateBtns = document.querySelectorAll('.reset-date');

// Filter DOM elements
const searchFilterEl = document.getElementById('search-filter');
const clearFiltersBtn = document.getElementById('clear-filters');
const filterPrsOpenedEl = document.getElementById('filter-prs-opened');
const filterPrsMergedEl = document.getElementById('filter-prs-merged');
const filterCommentsEl = document.getElementById('filter-comments');
const activityThresholdEl = document.getElementById('activity-threshold');
const thresholdValueEl = document.getElementById('threshold-value');
const visibleCountEl = document.getElementById('visible-count');
const totalCountEl = document.getElementById('total-count');

// Chart DOM elements
const showAllContributorsEl = document.getElementById('show-all-contributors');

// Note: DOMContentLoaded initialization moved to end of file to support URL state loading

// Initialize tab click handlers
function initializeTabs() {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const period = tab.dataset.period;
            switchTab(period);
        });
    });
}

// Initialize date picker event listeners
function initializeDatePickers() {
    // Daily date picker
    dailyDateEl.addEventListener('change', (e) => {
        if (e.target.value) {
            state.dateRanges.daily = new Date(e.target.value + 'T00:00:00');
            recalculateAndRender('daily');
        }
    });

    // Weekly date picker
    weeklyDateEl.addEventListener('change', (e) => {
        if (e.target.value) {
            // Parse week input (format: YYYY-Www)
            const [year, week] = e.target.value.split('-W');
            const weekDate = getDateFromWeek(parseInt(year), parseInt(week));
            state.dateRanges.weekly = weekDate;
            recalculateAndRender('weekly');
        }
    });

    // Monthly date picker
    monthlyDateEl.addEventListener('change', (e) => {
        if (e.target.value) {
            // Parse month input (format: YYYY-MM)
            const [year, month] = e.target.value.split('-');
            state.dateRanges.monthly = new Date(parseInt(year), parseInt(month) - 1, 1);
            recalculateAndRender('monthly');
        }
    });

    // Overall end date picker
    overallEndDateEl.addEventListener('change', (e) => {
        if (e.target.value) {
            state.dateRanges.overall.end = new Date(e.target.value + 'T23:59:59');
            recalculateAndRender('overall');
        }
    });

    // Reset date buttons
    resetDateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const period = btn.dataset.period;
            resetDateRange(period);
        });
    });
}

// Helper function to get date from ISO week number
function getDateFromWeek(year, week) {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dayOfWeek = simple.getDay();
    const isoWeekStart = simple;
    
    if (dayOfWeek <= 4) {
        isoWeekStart.setDate(simple.getDate() - simple.getDay() + 1);
    } else {
        isoWeekStart.setDate(simple.getDate() + 8 - simple.getDay());
    }
    
    return isoWeekStart;
}

// Reset date range for a specific period
function resetDateRange(period) {
    if (period === 'overall') {
        state.dateRanges.overall.end = null;
        overallEndDateEl.value = '';
    } else {
        state.dateRanges[period] = null;
        
        // Clear the input
        if (period === 'daily') dailyDateEl.value = '';
        if (period === 'weekly') weeklyDateEl.value = '';
        if (period === 'monthly') monthlyDateEl.value = '';
    }
    
    recalculateAndRender(period);
}

// Initialize filter event listeners
function initializeFilters() {
    // Search filter with debouncing
    let searchTimeout;
    searchFilterEl.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.filters.searchTerm = e.target.value.trim();
            applyFiltersAndRender();
        }, 300);
    });

    // Activity type checkboxes
    filterPrsOpenedEl.addEventListener('change', (e) => {
        state.filters.activityTypes.prsOpened = e.target.checked;
        applyFiltersAndRender();
    });

    filterPrsMergedEl.addEventListener('change', (e) => {
        state.filters.activityTypes.prsMerged = e.target.checked;
        applyFiltersAndRender();
    });

    filterCommentsEl.addEventListener('change', (e) => {
        state.filters.activityTypes.comments = e.target.checked;
        applyFiltersAndRender();
    });

    // Activity threshold slider with debouncing
    activityThresholdEl.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        state.filters.minActivityThreshold = value;
        thresholdValueEl.textContent = value;
        
        // Debounce the filter application
        clearTimeout(filterDebounceTimer);
        filterDebounceTimer = setTimeout(() => {
            applyFiltersAndRender();
        }, 300);
    });

    // Clear filters button
    clearFiltersBtn.addEventListener('click', () => {
        resetFilters();
        applyFiltersAndRender();
    });
}

// Reset all filters to default values
function resetFilters() {
    state.filters.searchTerm = '';
    state.filters.activityTypes.prsOpened = true;
    state.filters.activityTypes.prsMerged = true;
    state.filters.activityTypes.comments = true;
    state.filters.minActivityThreshold = 0;

    // Update UI elements
    searchFilterEl.value = '';
    filterPrsOpenedEl.checked = true;
    filterPrsMergedEl.checked = true;
    filterCommentsEl.checked = true;
    activityThresholdEl.value = 0;
    thresholdValueEl.textContent = '0';
}

// Apply filters to contributors array
function applyFilters(contributors) {
    return contributors.filter(c => {
        // Search filter
        if (state.filters.searchTerm && 
            !c.username.toLowerCase().includes(state.filters.searchTerm.toLowerCase())) {
            return false;
        }

        // Activity type filters - only filter out if ALL activity types are unchecked for this contributor
        const hasActivity = {
            prsOpened: c.prsOpened > 0,
            prsMerged: c.prsMerged > 0,
            comments: c.comments > 0
        };

        const enabledFilters = state.filters.activityTypes;
        
        // If contributor has activity in at least one enabled category, include them
        const hasEnabledActivity = 
            (hasActivity.prsOpened && enabledFilters.prsOpened) ||
            (hasActivity.prsMerged && enabledFilters.prsMerged) ||
            (hasActivity.comments && enabledFilters.comments);

        if (!hasEnabledActivity) {
            return false;
        }

        // Threshold filter
        const total = c.prsOpened + c.prsMerged + c.comments;
        if (total < state.filters.minActivityThreshold) {
            return false;
        }

        return true;
    });
}

// Update filter stats display
function updateFilterStats(visibleCount, totalCount, pageStart = null, pageEnd = null) {
    if (state.pagination.enabled && pageStart !== null && pageEnd !== null) {
        // Show page range when pagination is active
        visibleCountEl.textContent = `${pageStart}-${pageEnd}`;
        totalCountEl.textContent = totalCount;
    } else {
        visibleCountEl.textContent = visibleCount;
        totalCountEl.textContent = totalCount;
    }
}

// Apply filters and re-render the leaderboard
function applyFiltersAndRender() {
    // Reset pagination when filters change
    state.pagination.currentPage = 1;
    
    if (leaderboardData && leaderboardData[currentPeriod]) {
        renderLeaderboard(currentPeriod);
        
        // Debounce chart updates for better performance
        clearTimeout(chartDebounceTimer);
        chartDebounceTimer = setTimeout(() => {
            renderCharts();
        }, 300);
    }
}

// Initialize sorting event listeners
function initializeSorting() {
    const sortableHeaders = document.querySelectorAll('th.sortable');
    
    sortableHeaders.forEach(th => {
        th.addEventListener('click', () => {
            const column = th.dataset.sort;
            
            // Toggle direction if clicking the same column
            if (state.sorting.column === column) {
                state.sorting.direction = state.sorting.direction === 'asc' ? 'desc' : 'asc';
            } else {
                // New column - default to descending for numeric columns, ascending for text
                state.sorting.column = column;
                state.sorting.direction = column === 'username' ? 'asc' : 'desc';
            }
            
            updateSortIndicators();
            renderLeaderboard(currentPeriod);
        });
        
        // Add cursor pointer style
        th.style.cursor = 'pointer';
    });
    
    // Initialize sort indicators
    updateSortIndicators();
}

// Update sort indicator arrows on table headers
function updateSortIndicators() {
    const sortableHeaders = document.querySelectorAll('th.sortable');
    
    sortableHeaders.forEach(th => {
        const indicator = th.querySelector('.sort-indicator');
        const column = th.dataset.sort;
        
        if (column === state.sorting.column) {
            // Active column - show arrow
            indicator.textContent = state.sorting.direction === 'asc' ? '▲' : '▼';
            th.classList.add('sorted');
        } else {
            // Inactive column - no arrow
            indicator.textContent = '';
            th.classList.remove('sorted');
        }
    });
}

// Apply sorting to contributors array
function applySorting(contributors) {
    const sorted = [...contributors];
    const { column, direction } = state.sorting;
    
    sorted.sort((a, b) => {
        let aVal, bVal;
        
        // Calculate values based on column
        if (column === 'total') {
            aVal = a.prsOpened + a.prsMerged + a.comments;
            bVal = b.prsOpened + b.prsMerged + b.comments;
        } else if (column === 'rank') {
            // For rank, use the original index (will be recalculated after filtering)
            // Sort by total activity for rank
            aVal = a.prsOpened + a.prsMerged + a.comments;
            bVal = b.prsOpened + b.prsMerged + b.comments;
        } else {
            aVal = a[column];
            bVal = b[column];
        }
        
        // Handle string comparison
        if (typeof aVal === 'string') {
            const comparison = aVal.localeCompare(bVal);
            return direction === 'asc' ? comparison : -comparison;
        }
        
        // Handle numeric comparison
        const comparison = aVal - bVal;
        return direction === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
}

// Apply pagination to contributors array
function applyPagination(contributors) {
    const totalCount = contributors.length;
    
    // Enable pagination if more than 100 contributors
    state.pagination.enabled = totalCount > 100;
    
    if (!state.pagination.enabled) {
        return {
            paginatedData: contributors,
            totalPages: 1,
            pageStart: 1,
            pageEnd: totalCount
        };
    }
    
    // Calculate pagination
    const { currentPage, pageSize } = state.pagination;
    const totalPages = Math.ceil(totalCount / pageSize);
    
    // Ensure current page is within bounds
    if (currentPage > totalPages) {
        state.pagination.currentPage = totalPages;
    }
    if (currentPage < 1) {
        state.pagination.currentPage = 1;
    }
    
    const startIndex = (state.pagination.currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalCount);
    const paginatedData = contributors.slice(startIndex, endIndex);
    
    return {
        paginatedData,
        totalPages,
        pageStart: startIndex + 1,
        pageEnd: endIndex
    };
}

// Change to a specific page
function goToPage(page) {
    const { currentPage } = state.pagination;
    
    if (page === currentPage) return;
    
    state.pagination.currentPage = page;
    renderLeaderboard(currentPeriod);
}

// Render pagination controls
function renderPaginationControls(totalPages, currentPage, totalCount) {
    let paginationContainer = document.getElementById('pagination-controls');
    
    if (!paginationContainer) {
        // Create pagination container if it doesn't exist
        paginationContainer = document.createElement('div');
        paginationContainer.id = 'pagination-controls';
        paginationContainer.className = 'pagination-controls';
        
        const leaderboardContainer = document.getElementById('leaderboard-container');
        leaderboardContainer.appendChild(paginationContainer);
    }
    
    // Clear existing controls
    paginationContainer.innerHTML = '';
    
    // Don't show pagination if not enabled
    if (!state.pagination.enabled) {
        paginationContainer.style.display = 'none';
        return;
    }
    
    paginationContainer.style.display = 'flex';
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'pagination-btn';
    prevBtn.textContent = '← Previous';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
    paginationContainer.appendChild(prevBtn);
    
    // Page numbers container
    const pageNumbers = document.createElement('div');
    pageNumbers.className = 'page-numbers';
    
    // Calculate which page numbers to show
    const maxVisiblePages = 7;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    // Adjust start if we're near the end
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    // First page + ellipsis
    if (startPage > 1) {
        const firstBtn = createPageButton(1, currentPage);
        pageNumbers.appendChild(firstBtn);
        
        if (startPage > 2) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'pagination-ellipsis';
            ellipsis.textContent = '...';
            pageNumbers.appendChild(ellipsis);
        }
    }
    
    // Page number buttons
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPageButton(i, currentPage);
        pageNumbers.appendChild(pageBtn);
    }
    
    // Ellipsis + last page
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'pagination-ellipsis';
            ellipsis.textContent = '...';
            pageNumbers.appendChild(ellipsis);
        }
        
        const lastBtn = createPageButton(totalPages, currentPage);
        pageNumbers.appendChild(lastBtn);
    }
    
    paginationContainer.appendChild(pageNumbers);
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pagination-btn';
    nextBtn.textContent = 'Next →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
    paginationContainer.appendChild(nextBtn);
}

// Create a page number button
function createPageButton(pageNum, currentPage) {
    const btn = document.createElement('button');
    btn.className = 'page-btn';
    btn.textContent = pageNum;
    
    if (pageNum === currentPage) {
        btn.classList.add('active');
    }
    
    btn.addEventListener('click', () => goToPage(pageNum));
    return btn;
}

// Get date range for a specific period
function getDateRangeForPeriod(period, customDate = null) {
    const now = new Date();
    let start, end;
    
    switch(period) {
        case 'daily':
            const targetDate = customDate || now;
            start = new Date(targetDate);
            start.setHours(0, 0, 0, 0);
            end = new Date(targetDate);
            end.setHours(23, 59, 59, 999);
            break;
            
        case 'weekly':
            // Calculate week start (Monday)
            const weekDate = customDate || now;
            const dayOfWeek = weekDate.getDay();
            const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
            start = new Date(weekDate);
            start.setDate(weekDate.getDate() - diff);
            start.setHours(0, 0, 0, 0);
            end = new Date(start);
            end.setDate(start.getDate() + 6);
            end.setHours(23, 59, 59, 999);
            break;
            
        case 'monthly':
            const monthDate = customDate || now;
            start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
            start.setHours(0, 0, 0, 0);
            end = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
            end.setHours(23, 59, 59, 999);
            break;
            
        case 'overall':
            // Use start date from leaderboard data
            start = leaderboardData && leaderboardData.startDate 
                ? new Date(leaderboardData.startDate) 
                : new Date('2024-10-01');
            start.setHours(0, 0, 0, 0);
            end = customDate || now;
            end.setHours(23, 59, 59, 999);
            break;
    }
    
    return { start, end };
}

// Calculate leaderboard from filtered raw data
function calculateLeaderboardFromFiltered(filteredPRs, filteredComments) {
    const contributorMap = new Map();
    
    // Process PRs
    filteredPRs.forEach(pr => {
        // Count PR opened
        if (pr.author) {
            if (!contributorMap.has(pr.author)) {
                contributorMap.set(pr.author, { username: pr.author, prsOpened: 0, prsMerged: 0, comments: 0 });
            }
            contributorMap.get(pr.author).prsOpened++;
            
            // Count PR merged - attribute to author when merged is true
            if (pr.merged) {
                contributorMap.get(pr.author).prsMerged++;
            }
        }
    });
    
    // Process comments
    filteredComments.forEach(comment => {
        if (comment.author) {
            if (!contributorMap.has(comment.author)) {
                contributorMap.set(comment.author, { username: comment.author, prsOpened: 0, prsMerged: 0, comments: 0 });
            }
            contributorMap.get(comment.author).comments++;
        }
    });
    
    // Convert to array and sort by total activity
    const contributors = Array.from(contributorMap.values());
    contributors.sort((a, b) => {
        const totalA = a.prsOpened + a.prsMerged + a.comments;
        const totalB = b.prsOpened + b.prsMerged + b.comments;
        return totalB - totalA;
    });
    
    return contributors;
}

// Recalculate leaderboard for a specific period with custom date range
function recalculateLeaderboard(period) {
    if (!leaderboardData || !leaderboardData.rawData) {
        console.warn('Raw data not available for recalculation');
        return leaderboardData[period] || [];
    }
    
    // Get custom date or use default
    let customDate = null;
    if (period === 'overall') {
        customDate = state.dateRanges.overall.end;
    } else {
        customDate = state.dateRanges[period];
    }
    
    // If no custom date, return original data
    if (!customDate && period !== 'overall') {
        return leaderboardData[period] || [];
    }
    
    // Get date range
    const { start, end } = getDateRangeForPeriod(period, customDate);
    
    // Validate dates
    const startDate = leaderboardData.startDate ? new Date(leaderboardData.startDate) : new Date('2024-10-01');
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    if (start < startDate || end > today) {
        console.warn('Date range outside valid bounds');
        // Clamp to valid range
        if (start < startDate) start.setTime(startDate.getTime());
        if (end > today) end.setTime(today.getTime());
    }
    
    // Filter raw data by date range
    const rawPRs = leaderboardData.rawData.pullRequests || [];
    const rawComments = leaderboardData.rawData.comments || [];
    
    const filteredPRs = rawPRs.filter(pr => {
        const createdDate = new Date(pr.createdAt);
        const mergedDate = pr.mergedAt ? new Date(pr.mergedAt) : null;
        
        // Include PR if created in range OR merged in range
        return (createdDate >= start && createdDate <= end) ||
               (mergedDate && mergedDate >= start && mergedDate <= end);
    });
    
    const filteredComments = rawComments.filter(comment => {
        const date = new Date(comment.createdAt);
        return date >= start && date <= end;
    });
    
    // Calculate leaderboard from filtered data
    return calculateLeaderboardFromFiltered(filteredPRs, filteredComments);
}

// Recalculate and render for current period
function recalculateAndRender(period) {
    if (period === currentPeriod && leaderboardData) {
        const recalculated = recalculateLeaderboard(period);
        
        // Temporarily store recalculated data
        leaderboardData[period] = recalculated;
        
        renderLeaderboard(period);
        renderCharts();
    }
}

// Set min/max attributes on date inputs based on data availability
function setDateInputConstraints() {
    if (!leaderboardData) return;
    
    const startDate = leaderboardData.startDate || '2024-10-01';
    const today = new Date().toISOString().split('T')[0];
    
    // Set constraints for all date inputs
    dailyDateEl.min = startDate;
    dailyDateEl.max = today;
    
    // Week picker - convert to week format
    const startDateObj = new Date(startDate);
    const weekStart = getWeekString(startDateObj);
    const weekToday = getWeekString(new Date());
    weeklyDateEl.min = weekStart;
    weeklyDateEl.max = weekToday;
    
    // Month picker - convert to month format
    const monthStart = startDate.substring(0, 7); // YYYY-MM
    const monthToday = today.substring(0, 7);
    monthlyDateEl.min = monthStart;
    monthlyDateEl.max = monthToday;
    
    // Overall end date
    overallEndDateEl.min = startDate;
    overallEndDateEl.max = today;
    
    // Display overall start date
    const startDateFormatted = new Date(startDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    overallStartDateEl.textContent = startDateFormatted;
    
    // Store start date in state
    state.dateRanges.overall.start = new Date(startDate);
}

// Helper function to get ISO week string from date
function getWeekString(date) {
    const year = date.getFullYear();
    const week = getWeekNumber(date);
    return `${year}-W${week.toString().padStart(2, '0')}`;
}

// Helper function to get ISO week number
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// Fetch leaderboard data from API
async function fetchLeaderboard() {
    try {
        showLoading(true);

        const response = await fetch('/api/leaderboard');

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            
            // Handle 503 (data not yet available)
            if (response.status === 503 && errorData.isInitializing) {
                showError(errorData.message || 'Data is being fetched from GitHub. Please wait a moment and refresh.');
                // Auto-retry after 10 seconds
                setTimeout(fetchLeaderboard, 10000);
                return;
            }
            
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        leaderboardData = await response.json();

        // Update timestamp
        updateTimestamp(leaderboardData.lastUpdated);

        // Set date input constraints based on available data
        setDateInputConstraints();

        // Render current period
        renderLeaderboard(currentPeriod);

        showLoading(false);
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        showError(error.message || 'Failed to load leaderboard data. Please try again later.');
        showLoading(false);
    }
}

// Get activity level (low/medium/high) based on distribution
function getActivityLevel(value, field, allContributors) {
    const values = allContributors.map(c => c[field]).filter(v => v > 0);
    if (values.length === 0 || value === 0) return 'low';
    
    const max = Math.max(...values);
    const threshold = max / 3;
    
    if (value >= threshold * 2) return 'high';
    if (value >= threshold) return 'medium';
    return 'low';
}

// Calculate mini-bar width percentage
function getBarWidth(value, field, allContributors) {
    const max = Math.max(...allContributors.map(c => c[field]));
    return max > 0 ? (value / max) * 100 : 0;
}

// Render leaderboard for selected period
function renderLeaderboard(period) {
    if (!leaderboardData) {
        showError('No data available for this period.');
        return;
    }

    // Check if we need to recalculate based on custom date range
    let contributors;
    const hasCustomDate = period === 'overall' 
        ? state.dateRanges.overall.end !== null
        : state.dateRanges[period] !== null;
    
    if (hasCustomDate && leaderboardData.rawData) {
        contributors = recalculateLeaderboard(period);
    } else {
        contributors = leaderboardData[period] || [];
    }
    const totalCount = contributors.length;

    // Apply filters
    const filteredContributors = applyFilters(contributors);
    
    // Apply sorting
    const sortedContributors = applySorting(filteredContributors);
    const visibleCount = sortedContributors.length;

    // Apply pagination
    const { paginatedData, totalPages, pageStart, pageEnd } = applyPagination(sortedContributors);

    // Update filter stats with pagination info
    updateFilterStats(visibleCount, totalCount, pageStart, pageEnd);

    // Render pagination controls
    renderPaginationControls(totalPages, state.pagination.currentPage, visibleCount);

    // Clear existing rows
    leaderboardBody.innerHTML = '';

    // Check if there's any data after filtering
    if (visibleCount === 0) {
        if (totalCount === 0) {
            leaderboardBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No activity in this period</td></tr>';
        } else {
            leaderboardBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No contributors match the filters</td></tr>';
        }
        // Clear mobile cards if they exist
        renderMobileCards([]);
        // Still render charts even if table is empty (charts might show different data)
        renderCharts();
        return;
    }

    // Calculate the starting rank for this page
    const startRank = state.pagination.enabled ? pageStart : 1;

    // Performance optimization: Use document fragment for batch DOM updates
    const fragment = document.createDocumentFragment();

    // Create rows for each contributor on current page
    paginatedData.forEach((contributor, index) => {
        const row = document.createElement('tr');

        // Calculate actual rank (considering pagination)
        const actualRank = startRank + index;

        // Apply top 3 highlighting based on actual rank (not page position)
        highlightTopThree(row, actualRank);

        // Calculate total activity
        const total = contributor.prsOpened + contributor.prsMerged + contributor.comments;

        row.innerHTML = `
      <td class="rank">${actualRank}</td>
      <td class="username">${escapeHtml(contributor.username)}</td>
      <td class="activity-cell ${getActivityLevel(contributor.prsOpened, 'prsOpened', sortedContributors)}">
        ${contributor.prsOpened}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.prsOpened, 'prsOpened', sortedContributors)}%"></div>
      </td>
      <td class="activity-cell ${getActivityLevel(contributor.prsMerged, 'prsMerged', sortedContributors)}">
        ${contributor.prsMerged}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.prsMerged, 'prsMerged', sortedContributors)}%"></div>
      </td>
      <td class="activity-cell ${getActivityLevel(contributor.comments, 'comments', sortedContributors)}">
        ${contributor.comments}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.comments, 'comments', sortedContributors)}%"></div>
      </td>
      <td class="total-cell"><strong>${total}</strong></td>
    `;

        fragment.appendChild(row);
    });

    // Append all rows at once for better performance
    leaderboardBody.appendChild(fragment);
    
    // Render mobile cards (use paginated data)
    renderMobileCards(paginatedData, startRank);
    
    // Render charts after table
    renderCharts();
}

// Render mobile card layout
function renderMobileCards(contributors, startRank = 1) {
    // Check if mobile cards container exists, if not create it
    let mobileContainer = document.querySelector('.mobile-cards');
    if (!mobileContainer) {
        mobileContainer = document.createElement('div');
        mobileContainer.className = 'mobile-cards';
        const leaderboardContainer = document.querySelector('.leaderboard-container');
        leaderboardContainer.appendChild(mobileContainer);
    }
    
    // Clear existing cards
    mobileContainer.innerHTML = '';
    
    // Check if there's any data
    if (contributors.length === 0) {
        mobileContainer.innerHTML = '<div class="no-data-mobile">No contributors match the filters</div>';
        return;
    }
    
    // Performance optimization: Use document fragment for batch DOM updates
    const fragment = document.createDocumentFragment();
    
    // Create cards for each contributor
    contributors.forEach((contributor, index) => {
        const card = document.createElement('div');
        card.className = 'contributor-card';
        
        // Calculate actual rank (considering pagination)
        const actualRank = startRank + index;
        
        // Apply top 3 highlighting based on actual rank
        if (actualRank === 1) card.classList.add('rank-1');
        else if (actualRank === 2) card.classList.add('rank-2');
        else if (actualRank === 3) card.classList.add('rank-3');
        
        // Calculate total activity
        const total = contributor.prsOpened + contributor.prsMerged + contributor.comments;
        
        // Get activity levels
        const prsOpenedLevel = getActivityLevel(contributor.prsOpened, 'prsOpened', contributors);
        const prsMergedLevel = getActivityLevel(contributor.prsMerged, 'prsMerged', contributors);
        const commentsLevel = getActivityLevel(contributor.comments, 'comments', contributors);
        
        card.innerHTML = `
            <div class="card-header">
                <div class="card-rank">#${actualRank}</div>
                <div class="card-username">${escapeHtml(contributor.username)}</div>
            </div>
            <div class="card-stats">
                <div class="stat-item ${prsOpenedLevel}">
                    <div class="stat-label">PRs Opened</div>
                    <div class="stat-value">${contributor.prsOpened}</div>
                </div>
                <div class="stat-item ${prsMergedLevel}">
                    <div class="stat-label">PRs Merged</div>
                    <div class="stat-value">${contributor.prsMerged}</div>
                </div>
                <div class="stat-item ${commentsLevel}">
                    <div class="stat-label">Comments</div>
                    <div class="stat-value">${contributor.comments}</div>
                </div>
                <div class="stat-item total">
                    <div class="stat-label">Total Activity</div>
                    <div class="stat-value">${total}</div>
                </div>
            </div>
        `;
        
        fragment.appendChild(card);
    });
    
    // Append all cards at once for better performance
    mobileContainer.appendChild(fragment);
}

// Switch to a different tab
function switchTab(period) {
    // Update active tab styling
    tabs.forEach(tab => {
        if (tab.dataset.period === period) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // Update date picker visibility
    document.querySelectorAll('.date-picker').forEach(picker => {
        if (picker.dataset.period === period) {
            picker.classList.add('active');
        } else {
            picker.classList.remove('active');
        }
    });

    // Update current period and render
    currentPeriod = period;

    if (leaderboardData) {
        renderLeaderboard(period);
        renderCharts();
    }
}

// Apply gold/silver/bronze styling to top 3
function highlightTopThree(row, rank) {
    if (rank === 1) {
        row.classList.add('rank-1');
    } else if (rank === 2) {
        row.classList.add('rank-2');
    } else if (rank === 3) {
        row.classList.add('rank-3');
    }
}

// Update the last updated timestamp
function updateTimestamp(isoString) {
    const date = new Date(isoString);
    const formatted = date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
    });
    timestampEl.textContent = formatted;
}

// Show/hide loading indicator
function showLoading(show) {
    const filterPanel = document.getElementById('filter-panel');
    if (show) {
        loadingEl.style.display = 'flex';
        leaderboardContainer.style.display = 'none';
        filterPanel.classList.remove('visible');
    } else {
        loadingEl.style.display = 'none';
        leaderboardContainer.style.display = 'block';
        filterPanel.classList.add('visible');
    }
}

// Show error message
function showError(message) {
    leaderboardBody.innerHTML = `
    <tr>
      <td colspan="6" style="text-align: center; color: #e74c3c; padding: 2rem;">
        <strong>Error:</strong> ${escapeHtml(message)}
        <br><br>
        <button onclick="fetchLeaderboard()" style="padding: 0.5rem 1rem; cursor: pointer;">Retry</button>
      </td>
    </tr>
  `;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize chart event listeners
function initializeCharts() {
    // Show all contributors toggle
    showAllContributorsEl.addEventListener('change', (e) => {
        state.charts.showAllContributors = e.target.checked;
        renderCharts();
    });
}

// Generate color palette for charts
function generateColors(count) {
    const colors = [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
        'rgba(199, 199, 199, 0.8)',
        'rgba(83, 102, 255, 0.8)',
        'rgba(255, 99, 255, 0.8)',
        'rgba(99, 255, 132, 0.8)'
    ];
    
    // Repeat colors if needed
    return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
}

// Render charts from contributor data
function renderCharts() {
    if (!leaderboardData || !leaderboardData[currentPeriod]) {
        return;
    }
    
    // Get contributors for current period (with custom date range if applicable)
    let contributors;
    const hasCustomDate = currentPeriod === 'overall' 
        ? state.dateRanges.overall.end !== null
        : state.dateRanges[currentPeriod] !== null;
    
    if (hasCustomDate && leaderboardData.rawData) {
        contributors = recalculateLeaderboard(currentPeriod);
    } else {
        contributors = leaderboardData[currentPeriod] || [];
    }
    
    // Apply filters
    const filtered = applyFilters(contributors);
    
    // Sort by prsMerged in descending order
    const sorted = [...filtered].sort((a, b) => b.prsMerged - a.prsMerged);
    
    // Get top contributors based on toggle
    const topContributors = state.charts.showAllContributors 
        ? sorted 
        : sorted.slice(0, 10);
    
    // Destroy existing charts
    if (barChart) {
        barChart.destroy();
        barChart = null;
    }
    if (pieChart) {
        pieChart.destroy();
        pieChart = null;
    }
    
    // Don't render if no data
    if (topContributors.length === 0) {
        return;
    }
    
    // Performance optimization: Disable animations for large datasets
    const isLargeDataset = topContributors.length > 50;
    
    // Bar Chart - PRs Merged
    const barCtx = document.getElementById('merge-bar-chart').getContext('2d');
    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: topContributors.map(c => c.username),
            datasets: [{
                label: 'PRs Merged',
                data: topContributors.map(c => c.prsMerged),
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',  // Horizontal bars
            animation: isLargeDataset ? false : {
                duration: 750
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const contributor = topContributors[context.dataIndex];
                            return [
                                `PRs Merged: ${contributor.prsMerged}`,
                                `PRs Opened: ${contributor.prsOpened}`,
                                `Comments: ${contributor.comments}`,
                                `Total: ${contributor.prsOpened + contributor.prsMerged + contributor.comments}`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { precision: 0 }
                }
            }
        }
    });
    
    // Pie Chart - Merge Distribution
    const pieCtx = document.getElementById('merge-pie-chart').getContext('2d');
    const totalMerges = topContributors.reduce((sum, c) => sum + c.prsMerged, 0);
    
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: topContributors.map(c => c.username),
            datasets: [{
                data: topContributors.map(c => c.prsMerged),
                backgroundColor: generateColors(topContributors.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: isLargeDataset ? false : {
                duration: 750
            },
            plugins: {
                legend: {
                    position: 'right',
                    labels: { 
                        boxWidth: 12, 
                        padding: 10,
                        font: {
                            size: 11
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const value = context.parsed;
                            const percentage = totalMerges > 0 
                                ? ((value / totalMerges) * 100).toFixed(1) 
                                : 0;
                            return `${context.label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// Data Info Panel Functions
// ============================================

// Populate data info panel with current leaderboard data
function populateDataInfo() {
    if (!leaderboardData) {
        console.warn('No leaderboard data available to populate info panel');
        return;
    }
    
    // Repository info
    const repoElement = document.getElementById('info-repo');
    if (repoElement) {
        repoElement.textContent = leaderboardData.repository || 'N/A';
    }
    
    // Start date
    const startDateElement = document.getElementById('info-start-date');
    if (startDateElement && leaderboardData.startDate) {
        const startDate = new Date(leaderboardData.startDate);
        startDateElement.textContent = startDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    // Last updated timestamp
    const lastUpdatedElement = document.getElementById('info-last-updated');
    if (lastUpdatedElement && leaderboardData.lastUpdated) {
        const lastUpdated = new Date(leaderboardData.lastUpdated);
        lastUpdatedElement.textContent = lastUpdated.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'
        });
    }
    
    // Next refresh time (lastUpdated + 30 minutes)
    const nextRefreshElement = document.getElementById('info-next-refresh');
    if (nextRefreshElement && leaderboardData.lastUpdated) {
        const lastUpdated = new Date(leaderboardData.lastUpdated);
        const nextRefresh = new Date(lastUpdated.getTime() + 30 * 60 * 1000);
        nextRefreshElement.textContent = nextRefresh.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'
        });
    }
    
    // Data summary - Total PRs analyzed
    const totalPRsElement = document.getElementById('info-total-prs');
    if (totalPRsElement && leaderboardData.rawData && leaderboardData.rawData.pullRequests) {
        totalPRsElement.textContent = leaderboardData.rawData.pullRequests.length.toLocaleString();
    } else if (totalPRsElement) {
        totalPRsElement.textContent = 'N/A';
    }
    
    // Data summary - Total comments analyzed
    const totalCommentsElement = document.getElementById('info-total-comments');
    if (totalCommentsElement && leaderboardData.rawData && leaderboardData.rawData.comments) {
        totalCommentsElement.textContent = leaderboardData.rawData.comments.length.toLocaleString();
    } else if (totalCommentsElement) {
        totalCommentsElement.textContent = 'N/A';
    }
    
    // Data summary - Total contributors
    const totalContributorsElement = document.getElementById('info-total-contributors');
    if (totalContributorsElement) {
        // Collect unique contributors from all periods
        const allContributors = new Set();
        ['daily', 'weekly', 'monthly', 'overall'].forEach(period => {
            if (leaderboardData[period]) {
                leaderboardData[period].forEach(c => allContributors.add(c.username));
            }
        });
        totalContributorsElement.textContent = allContributors.size.toLocaleString();
    }
}

// Initialize data info panel toggle functionality
function initializeDataInfoPanel() {
    const toggleButton = document.getElementById('toggle-data-info');
    const infoContent = document.getElementById('data-info-content');
    const arrow = toggleButton ? toggleButton.querySelector('.arrow') : null;
    
    if (!toggleButton || !infoContent) {
        console.warn('Data info panel elements not found');
        return;
    }
    
    // Toggle panel on button click
    toggleButton.addEventListener('click', () => {
        const isVisible = infoContent.style.display === 'block';
        
        if (isVisible) {
            // Collapse panel
            infoContent.style.display = 'none';
            if (arrow) arrow.textContent = '▼';
        } else {
            // Expand panel and populate data
            infoContent.style.display = 'block';
            if (arrow) arrow.textContent = '▲';
            populateDataInfo();
        }
    });
    
    // Initialize as collapsed
    infoContent.style.display = 'none';
    if (arrow) arrow.textContent = '▼';
}

// Initialize manual refresh functionality
function initializeManualRefresh() {
    const refreshButton = document.getElementById('manual-refresh');
    
    if (!refreshButton) {
        console.warn('Manual refresh button not found');
        return;
    }
    
    refreshButton.addEventListener('click', async () => {
        // Disable button and show loading state
        refreshButton.disabled = true;
        const originalText = refreshButton.textContent;
        refreshButton.textContent = '⏳ Refreshing...';
        
        try {
            // Call the admin refresh endpoint
            const response = await fetch('/api/admin/refresh', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                // Wait 5 seconds for the backend to process, then fetch new data
                setTimeout(async () => {
                    await fetchLeaderboard();
                    
                    // Re-populate the data info panel if it's open
                    const infoContent = document.getElementById('data-info-content');
                    if (infoContent && infoContent.style.display === 'block') {
                        populateDataInfo();
                    }
                    
                    // Re-enable button
                    refreshButton.disabled = false;
                    refreshButton.textContent = originalText;
                    
                    // Show success feedback
                    refreshButton.textContent = '✓ Refreshed!';
                    setTimeout(() => {
                        refreshButton.textContent = originalText;
                    }, 2000);
                }, 5000);
            } else {
                throw new Error('Refresh request failed');
            }
        } catch (error) {
            console.error('Manual refresh failed:', error);
            
            // Re-enable button and show error
            refreshButton.disabled = false;
            refreshButton.textContent = '✗ Failed';
            
            setTimeout(() => {
                refreshButton.textContent = originalText;
            }, 2000);
        }
    });
}

// ============================================================================
// Export and Share Functionality
// ============================================================================

// Initialize export and share functionality
function initializeExportAndShare() {
    const exportBtn = document.getElementById('export-btn');
    const shareBtn = document.getElementById('share-btn');
    const exportModal = document.getElementById('export-modal');
    const shareModal = document.getElementById('share-modal');
    const exportOptions = document.querySelectorAll('.export-option');
    const copyUrlBtn = document.getElementById('copy-url');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    
    // Export button click
    exportBtn.addEventListener('click', () => {
        exportModal.classList.add('show');
    });
    
    // Share button click
    shareBtn.addEventListener('click', () => {
        const url = generateShareURL();
        document.getElementById('share-url').value = url;
        shareModal.classList.add('show');
    });
    
    // Export option clicks
    exportOptions.forEach(option => {
        option.addEventListener('click', () => {
            const format = option.dataset.format;
            exportData(format);
            exportModal.classList.remove('show');
        });
    });
    
    // Copy URL button
    copyUrlBtn.addEventListener('click', async () => {
        const urlInput = document.getElementById('share-url');
        
        try {
            // Try modern clipboard API first
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(urlInput.value);
            } else {
                // Fallback for older browsers
                urlInput.select();
                urlInput.setSelectionRange(0, 99999); // For mobile devices
                document.execCommand('copy');
            }
            
            // Show success feedback
            const originalText = copyUrlBtn.textContent;
            const originalBg = copyUrlBtn.style.background;
            copyUrlBtn.textContent = '✓ Copied!';
            copyUrlBtn.style.background = '#28a745';
            
            setTimeout(() => {
                copyUrlBtn.textContent = originalText;
                copyUrlBtn.style.background = originalBg;
            }, 2000);
        } catch (err) {
            console.error('Failed to copy URL:', err);
            alert('Failed to copy URL. Please copy it manually.');
        }
    });
    
    // Close modal buttons
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            exportModal.classList.remove('show');
            shareModal.classList.remove('show');
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === exportModal) {
            exportModal.classList.remove('show');
        }
        if (e.target === shareModal) {
            shareModal.classList.remove('show');
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (exportModal.classList.contains('show')) {
                exportModal.classList.remove('show');
            }
            if (shareModal.classList.contains('show')) {
                shareModal.classList.remove('show');
            }
        }
    });
}

// Generate CSV from contributors data
function generateCSV(contributors) {
    const headers = ['Rank', 'Username', 'PRs Opened', 'PRs Merged', 'Comments', 'Total'];
    const rows = contributors.map((c, i) => {
        const total = c.prsOpened + c.prsMerged + c.comments;
        return [i + 1, c.username, c.prsOpened, c.prsMerged, c.comments, total];
    });
    
    // Create CSV content
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');
    
    return csvContent;
}

// Export data in specified format
function exportData(format) {
    if (!leaderboardData || !leaderboardData[currentPeriod]) {
        alert('No data available to export');
        return;
    }
    
    // Get contributors for current period (with custom date range if applicable)
    let contributors;
    const hasCustomDate = currentPeriod === 'overall' 
        ? state.dateRanges.overall.end !== null
        : state.dateRanges[currentPeriod] !== null;
    
    if (hasCustomDate && leaderboardData.rawData) {
        contributors = recalculateLeaderboard(currentPeriod);
    } else {
        contributors = leaderboardData[currentPeriod] || [];
    }
    
    // Apply filters and sorting
    const filteredContributors = applyFilters(contributors);
    const sortedContributors = applySorting(filteredContributors);
    
    // Get date range info
    let dateRangeInfo = '';
    if (currentPeriod === 'overall') {
        const startDate = leaderboardData.startDate || 'N/A';
        const endDate = state.dateRanges.overall.end 
            ? state.dateRanges.overall.end.toISOString().split('T')[0]
            : 'Now';
        dateRangeInfo = `${startDate} to ${endDate}`;
    } else {
        const customDate = state.dateRanges[currentPeriod];
        if (customDate) {
            dateRangeInfo = customDate.toISOString().split('T')[0];
        } else {
            dateRangeInfo = 'Current';
        }
    }
    
    // Generate timestamp for filename
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `leaderboard-${currentPeriod}-${timestamp}.${format}`;
    
    if (format === 'csv') {
        const csv = generateCSV(sortedContributors);
        downloadFile(csv, filename, 'text/csv');
    } else if (format === 'json') {
        const jsonData = {
            metadata: {
                period: currentPeriod,
                dateRange: dateRangeInfo,
                exportDate: new Date().toISOString(),
                repository: leaderboardData.repository || 'N/A',
                filters: {
                    searchTerm: state.filters.searchTerm,
                    activityTypes: state.filters.activityTypes,
                    minActivityThreshold: state.filters.minActivityThreshold
                },
                sorting: state.sorting,
                totalContributors: contributors.length,
                filteredContributors: sortedContributors.length
            },
            contributors: sortedContributors.map((c, i) => ({
                rank: i + 1,
                username: c.username,
                prsOpened: c.prsOpened,
                prsMerged: c.prsMerged,
                comments: c.comments,
                total: c.prsOpened + c.prsMerged + c.comments
            }))
        };
        
        const json = JSON.stringify(jsonData, null, 2);
        downloadFile(json, filename, 'application/json');
    }
}

// Download file to user's computer
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Generate shareable URL with current state
function generateShareURL() {
    const url = new URL(window.location.href);
    const params = new URLSearchParams();
    
    // Period
    params.set('period', currentPeriod);
    
    // Filters
    if (state.filters.searchTerm) {
        params.set('search', state.filters.searchTerm);
    }
    params.set('filterPRsOpened', state.filters.activityTypes.prsOpened);
    params.set('filterPRsMerged', state.filters.activityTypes.prsMerged);
    params.set('filterComments', state.filters.activityTypes.comments);
    if (state.filters.minActivityThreshold > 0) {
        params.set('minActivity', state.filters.minActivityThreshold);
    }
    
    // Date range
    if (currentPeriod === 'overall' && state.dateRanges.overall.end) {
        params.set('endDate', state.dateRanges.overall.end.toISOString().split('T')[0]);
    } else if (state.dateRanges[currentPeriod]) {
        params.set('date', state.dateRanges[currentPeriod].toISOString().split('T')[0]);
    }
    
    // Sorting
    if (state.sorting.column !== 'rank') {
        params.set('sortBy', state.sorting.column);
        params.set('sortDir', state.sorting.direction);
    }
    
    // Charts
    if (state.charts.showAllContributors) {
        params.set('showAll', 'true');
    }
    
    url.search = params.toString();
    return url.toString();
}

// Load state from URL parameters
function loadStateFromURL() {
    const params = new URLSearchParams(window.location.search);
    
    // Period
    if (params.has('period')) {
        const period = params.get('period');
        if (['daily', 'weekly', 'monthly', 'overall'].includes(period)) {
            currentPeriod = period;
        }
    }
    
    // Filters
    if (params.has('search')) {
        state.filters.searchTerm = params.get('search');
        searchFilterEl.value = state.filters.searchTerm;
    }
    if (params.has('filterPRsOpened')) {
        state.filters.activityTypes.prsOpened = params.get('filterPRsOpened') === 'true';
        filterPrsOpenedEl.checked = state.filters.activityTypes.prsOpened;
    }
    if (params.has('filterPRsMerged')) {
        state.filters.activityTypes.prsMerged = params.get('filterPRsMerged') === 'true';
        filterPrsMergedEl.checked = state.filters.activityTypes.prsMerged;
    }
    if (params.has('filterComments')) {
        state.filters.activityTypes.comments = params.get('filterComments') === 'true';
        filterCommentsEl.checked = state.filters.activityTypes.comments;
    }
    if (params.has('minActivity')) {
        state.filters.minActivityThreshold = parseInt(params.get('minActivity'));
        activityThresholdEl.value = state.filters.minActivityThreshold;
        thresholdValueEl.textContent = state.filters.minActivityThreshold;
    }
    
    // Date range
    if (params.has('date')) {
        const dateStr = params.get('date');
        const date = new Date(dateStr + 'T00:00:00');
        state.dateRanges[currentPeriod] = date;
        
        // Set the appropriate input
        if (currentPeriod === 'daily') {
            dailyDateEl.value = dateStr;
        } else if (currentPeriod === 'weekly') {
            // Convert to week format
            const weekStr = getWeekString(date);
            weeklyDateEl.value = weekStr;
        } else if (currentPeriod === 'monthly') {
            // Convert to month format
            monthlyDateEl.value = dateStr.substring(0, 7);
        }
    }
    if (params.has('endDate') && currentPeriod === 'overall') {
        const dateStr = params.get('endDate');
        state.dateRanges.overall.end = new Date(dateStr + 'T23:59:59');
        overallEndDateEl.value = dateStr;
    }
    
    // Sorting
    if (params.has('sortBy')) {
        state.sorting.column = params.get('sortBy');
    }
    if (params.has('sortDir')) {
        state.sorting.direction = params.get('sortDir');
    }
    
    // Charts
    if (params.has('showAll')) {
        state.charts.showAllContributors = params.get('showAll') === 'true';
        showAllContributorsEl.checked = state.charts.showAllContributors;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Load state from URL first
    loadStateFromURL();
    
    initializeTabs();
    initializeFilters();
    initializeDatePickers();
    initializeCharts();
    initializeSorting();
    initializeDataInfoPanel();
    initializeManualRefresh();
    initializeExportAndShare();
    
    // Switch to the period from URL if specified
    if (currentPeriod !== 'daily') {
        switchTab(currentPeriod);
    }
    
    fetchLeaderboard();

    // Auto-refresh every 30 minutes
    setInterval(fetchLeaderboard, 30 * 60 * 1000);
});


