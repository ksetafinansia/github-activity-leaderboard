# Design Document

## Overview

This design extends the existing GitHub Activity Leaderboard with advanced UI capabilities including sophisticated filtering, interactive charts, custom date range selection, and data transparency. The implementation uses lightweight, dependency-minimal libraries to maintain the app's simplicity while adding powerful analytics features.

**Key Additions:**
- Chart.js for interactive visualizations (bar and pie charts)
- Custom date range selection with native HTML5 date inputs
- Client-side filtering and sorting (no backend changes needed)
- URL-based state management for sharing
- CSV/JSON export functionality

**Technology Stack:**
- Chart.js 4.x (lightweight charting library, ~200KB)
- Native HTML5 date inputs (no date picker library needed)
- Vanilla JavaScript (maintaining existing approach)
- CSS Grid and Flexbox for responsive layouts

## Architecture

The design maintains the existing architecture with all enhancements on the frontend. The backend API remains unchanged, with all filtering, date range calculations, and chart generation happening client-side.

```
┌─────────────────────────────────────────┐
│         Enhanced Frontend               │
│  ┌───────────────────────────────────┐ │
│  │  Filter Panel                     │ │
│  │  - Search, Activity Type, Slider  │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │  Date Range Selector              │ │
│  │  - Period-specific pickers        │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │  Charts Section                   │ │
│  │  - Bar Chart, Pie Chart           │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │  Enhanced Table                   │ │
│  │  - Sortable, Color-coded          │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │  Data Info Panel                  │ │
│  │  - Methodology, Stats             │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
         │
         ▼
   Existing Backend API
   (No changes required)
```


## Components and Interfaces

### 1. Enhanced Frontend State Management

**Extended Global State (public/app.js):**
```javascript
const state = {
  // Existing
  leaderboardData: null,
  currentPeriod: 'daily',
  
  // New additions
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
      start: null,    // Uses configured START_DATE
      end: null       // null for "now"
    }
  },
  sorting: {
    column: 'rank',
    direction: 'asc'
  },
  charts: {
    showAllContributors: false  // false = top 10, true = all
  }
};
```

### 2. Filter Panel Component

**HTML Structure:**
```html
<div class="filter-panel">
  <div class="filter-row">
    <input type="text" id="search-filter" placeholder="Search contributors...">
    <button id="clear-filters">Clear Filters</button>
  </div>
  
  <div class="filter-row">
    <label><input type="checkbox" id="filter-prs-opened" checked> PRs Opened</label>
    <label><input type="checkbox" id="filter-prs-merged" checked> PRs Merged</label>
    <label><input type="checkbox" id="filter-comments" checked> Comments</label>
  </div>
  
  <div class="filter-row">
    <label for="activity-threshold">Min Activity: <span id="threshold-value">0</span></label>
    <input type="range" id="activity-threshold" min="0" max="100" value="0">
  </div>
  
  <div class="filter-stats">
    Showing <span id="visible-count">0</span> of <span id="total-count">0</span> contributors
  </div>
</div>
```

**JavaScript Functions:**
```javascript
function applyFilters(contributors) {
  return contributors.filter(c => {
    // Search filter
    if (state.filters.searchTerm && 
        !c.username.toLowerCase().includes(state.filters.searchTerm.toLowerCase())) {
      return false;
    }
    
    // Activity type filters
    if (!state.filters.activityTypes.prsOpened && c.prsOpened > 0 && 
        c.prsMerged === 0 && c.comments === 0) return false;
    if (!state.filters.activityTypes.prsMerged && c.prsMerged > 0 && 
        c.prsOpened === 0 && c.comments === 0) return false;
    if (!state.filters.activityTypes.comments && c.comments > 0 && 
        c.prsOpened === 0 && c.prsMerged === 0) return false;
    
    // Threshold filter
    const total = c.prsOpened + c.prsMerged + c.comments;
    if (total < state.filters.minActivityThreshold) return false;
    
    return true;
  });
}
```


### 3. Date Range Selector Component

**HTML Structure:**
```html
<div class="date-range-selector">
  <!-- Daily: Single date picker -->
  <div class="date-picker daily-picker" data-period="daily">
    <label>Select Date:</label>
    <input type="date" id="daily-date">
    <button class="reset-date">Today</button>
  </div>
  
  <!-- Weekly: Week picker (using date input with week calculation) -->
  <div class="date-picker weekly-picker" data-period="weekly">
    <label>Select Week:</label>
    <input type="week" id="weekly-date">
    <button class="reset-date">This Week</button>
  </div>
  
  <!-- Monthly: Month picker -->
  <div class="date-picker monthly-picker" data-period="monthly">
    <label>Select Month:</label>
    <input type="month" id="monthly-date">
    <button class="reset-date">This Month</button>
  </div>
  
  <!-- Overall: Date range -->
  <div class="date-picker overall-picker" data-period="overall">
    <label>From: <span id="overall-start-date"></span></label>
    <label>To:</label>
    <input type="date" id="overall-end-date">
    <button class="reset-date">Now</button>
  </div>
</div>
```

**JavaScript Functions:**
```javascript
function recalculateLeaderboard(period, customDateRange) {
  // Get raw data from leaderboardData
  const rawPRs = leaderboardData.rawData.pullRequests;
  const rawComments = leaderboardData.rawData.comments;
  
  // Filter by custom date range
  const { start, end } = getDateRangeForPeriod(period, customDateRange);
  const filteredPRs = rawPRs.filter(pr => {
    const date = new Date(pr.createdAt);
    return date >= start && date <= end;
  });
  const filteredComments = rawComments.filter(c => {
    const date = new Date(c.createdAt);
    return date >= start && date <= end;
  });
  
  // Recalculate leaderboard (reuse calculator logic)
  return calculateLeaderboardFromFiltered(filteredPRs, filteredComments);
}

function getDateRangeForPeriod(period, customDate) {
  const now = new Date();
  let start, end = now;
  
  switch(period) {
    case 'daily':
      const targetDate = customDate || now;
      start = new Date(targetDate.setHours(0,0,0,0));
      end = new Date(targetDate.setHours(23,59,59,999));
      break;
    case 'weekly':
      // Calculate week start (Monday)
      const weekDate = customDate || now;
      const dayOfWeek = weekDate.getDay();
      const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      start = new Date(weekDate);
      start.setDate(weekDate.getDate() - diff);
      start.setHours(0,0,0,0);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23,59,59,999);
      break;
    case 'monthly':
      const monthDate = customDate || now;
      start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      end = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999);
      break;
    case 'overall':
      start = new Date(leaderboardData.startDate);
      end = customDate || now;
      break;
  }
  
  return { start, end };
}
```

**Backend API Enhancement:**
The backend needs to provide raw PR and comment data with timestamps. We'll add a new endpoint:

```javascript
// server.js - New endpoint
app.get('/api/raw-data', async (req, res) => {
  try {
    const rawData = await loadRawData(); // Load from data/raw.json
    if (!rawData) {
      return res.status(503).json({ error: 'Raw data not available' });
    }
    res.json(rawData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load raw data' });
  }
});
```


### 4. Charts Component

**HTML Structure:**
```html
<div class="charts-section">
  <div class="chart-controls">
    <h3>Merge Activity Summary</h3>
    <label>
      <input type="checkbox" id="show-all-contributors">
      Show All Contributors (default: Top 10)
    </label>
  </div>
  
  <div class="charts-container">
    <div class="chart-wrapper">
      <h4>PRs Merged by Contributor</h4>
      <canvas id="merge-bar-chart"></canvas>
    </div>
    
    <div class="chart-wrapper">
      <h4>Merge Distribution</h4>
      <canvas id="merge-pie-chart"></canvas>
    </div>
  </div>
</div>
```

**Chart.js Implementation:**
```javascript
let barChart = null;
let pieChart = null;

function renderCharts(contributors) {
  const filtered = applyFilters(contributors);
  const sorted = [...filtered].sort((a, b) => b.prsMerged - a.prsMerged);
  const topContributors = state.charts.showAllContributors 
    ? sorted 
    : sorted.slice(0, 10);
  
  // Destroy existing charts
  if (barChart) barChart.destroy();
  if (pieChart) pieChart.destroy();
  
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
      plugins: {
        legend: {
          position: 'right',
          labels: { boxWidth: 12, padding: 10 }
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const value = context.parsed;
              const percentage = ((value / totalMerges) * 100).toFixed(1);
              return `${context.label}: ${value} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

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
```

**CDN Integration (index.html):**
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
```


### 5. Enhanced Table Component

**HTML Structure:**
```html
<table id="leaderboard">
  <thead>
    <tr>
      <th data-sort="rank" class="sortable">
        Rank <span class="sort-indicator">▼</span>
      </th>
      <th data-sort="username" class="sortable">
        Contributor <span class="sort-indicator"></span>
      </th>
      <th data-sort="prsOpened" class="sortable">
        PRs Opened <span class="sort-indicator"></span>
      </th>
      <th data-sort="prsMerged" class="sortable">
        PRs Merged <span class="sort-indicator"></span>
      </th>
      <th data-sort="comments" class="sortable">
        Comments <span class="sort-indicator"></span>
      </th>
      <th data-sort="total" class="sortable">
        Total <span class="sort-indicator"></span>
      </th>
    </tr>
  </thead>
  <tbody id="leaderboard-body">
    <!-- Populated by JS -->
  </tbody>
</table>
```

**Enhanced Rendering:**
```javascript
function renderEnhancedTable(contributors) {
  const filtered = applyFilters(contributors);
  const sorted = applySorting(filtered);
  
  leaderboardBody.innerHTML = '';
  
  if (sorted.length === 0) {
    leaderboardBody.innerHTML = '<tr><td colspan="6" class="no-data">No contributors match the filters</td></tr>';
    return;
  }
  
  sorted.forEach((contributor, index) => {
    const row = document.createElement('tr');
    const total = contributor.prsOpened + contributor.prsMerged + contributor.comments;
    
    // Apply top 3 highlighting
    highlightTopThree(row, index + 1);
    
    row.innerHTML = `
      <td class="rank">${index + 1}</td>
      <td class="username">${escapeHtml(contributor.username)}</td>
      <td class="activity-cell ${getActivityLevel(contributor.prsOpened, 'prsOpened', sorted)}">
        ${contributor.prsOpened}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.prsOpened, 'prsOpened', sorted)}%"></div>
      </td>
      <td class="activity-cell ${getActivityLevel(contributor.prsMerged, 'prsMerged', sorted)}">
        ${contributor.prsMerged}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.prsMerged, 'prsMerged', sorted)}%"></div>
      </td>
      <td class="activity-cell ${getActivityLevel(contributor.comments, 'comments', sorted)}">
        ${contributor.comments}
        <div class="mini-bar" style="width: ${getBarWidth(contributor.comments, 'comments', sorted)}%"></div>
      </td>
      <td class="total-cell"><strong>${total}</strong></td>
    `;
    
    leaderboardBody.appendChild(row);
  });
  
  updateFilterStats(sorted.length, contributors.length);
}

function getActivityLevel(value, field, allContributors) {
  const values = allContributors.map(c => c[field]).filter(v => v > 0);
  if (values.length === 0) return 'low';
  
  const max = Math.max(...values);
  const threshold = max / 3;
  
  if (value >= threshold * 2) return 'high';
  if (value >= threshold) return 'medium';
  return 'low';
}

function getBarWidth(value, field, allContributors) {
  const max = Math.max(...allContributors.map(c => c[field]));
  return max > 0 ? (value / max) * 100 : 0;
}

function applySorting(contributors) {
  const sorted = [...contributors];
  const { column, direction } = state.sorting;
  
  sorted.sort((a, b) => {
    let aVal, bVal;
    
    if (column === 'total') {
      aVal = a.prsOpened + a.prsMerged + a.comments;
      bVal = b.prsOpened + b.prsMerged + b.comments;
    } else {
      aVal = a[column];
      bVal = b[column];
    }
    
    if (typeof aVal === 'string') {
      return direction === 'asc' 
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
  
  return sorted;
}

// Table header click handler
document.querySelectorAll('th.sortable').forEach(th => {
  th.addEventListener('click', () => {
    const column = th.dataset.sort;
    
    if (state.sorting.column === column) {
      state.sorting.direction = state.sorting.direction === 'asc' ? 'desc' : 'asc';
    } else {
      state.sorting.column = column;
      state.sorting.direction = 'desc';
    }
    
    updateSortIndicators();
    renderEnhancedTable(leaderboardData[currentPeriod]);
  });
});
```

**CSS for Activity Levels:**
```css
.activity-cell {
  position: relative;
  padding: 8px;
}

.activity-cell.low { background-color: rgba(200, 200, 200, 0.2); }
.activity-cell.medium { background-color: rgba(255, 206, 86, 0.3); }
.activity-cell.high { background-color: rgba(75, 192, 192, 0.3); }

.mini-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  transition: width 0.3s ease;
}
```


### 6. Data Transparency Panel

**HTML Structure:**
```html
<div class="data-info-panel">
  <button class="toggle-info" id="toggle-data-info">
    <span class="icon">ℹ️</span> Data Collection Info
    <span class="arrow">▼</span>
  </button>
  
  <div class="info-content" id="data-info-content" style="display: none;">
    <div class="info-section">
      <h4>Data Collection Methodology</h4>
      <ul>
        <li><strong>PRs Opened:</strong> Pull requests created by the contributor</li>
        <li><strong>PRs Merged:</strong> Pull requests merged by the contributor (as the merger)</li>
        <li><strong>Comments:</strong> PR review comments and issue comments made by the contributor</li>
      </ul>
    </div>
    
    <div class="info-section">
      <h4>Data Sources</h4>
      <table class="info-table">
        <tr>
          <td>Repository:</td>
          <td><strong id="info-repo"></strong></td>
        </tr>
        <tr>
          <td>Start Date:</td>
          <td><strong id="info-start-date"></strong></td>
        </tr>
        <tr>
          <td>Last Updated:</td>
          <td><strong id="info-last-updated"></strong></td>
        </tr>
        <tr>
          <td>Next Refresh:</td>
          <td><strong id="info-next-refresh"></strong></td>
        </tr>
      </table>
    </div>
    
    <div class="info-section">
      <h4>GitHub API Endpoints</h4>
      <ul class="api-list">
        <li><code>GET /repos/{owner}/{repo}/pulls</code> - Fetch all pull requests</li>
        <li><code>GET /repos/{owner}/{repo}/pulls/{number}/comments</code> - Fetch PR comments</li>
        <li><code>GET /repos/{owner}/{repo}/issues/{number}/comments</code> - Fetch issue comments</li>
      </ul>
    </div>
    
    <div class="info-section">
      <h4>Data Summary</h4>
      <table class="info-table">
        <tr>
          <td>Total PRs Analyzed:</td>
          <td><strong id="info-total-prs"></strong></td>
        </tr>
        <tr>
          <td>Total Comments Analyzed:</td>
          <td><strong id="info-total-comments"></strong></td>
        </tr>
        <tr>
          <td>Total Contributors:</td>
          <td><strong id="info-total-contributors"></strong></td>
        </tr>
      </table>
    </div>
    
    <div class="info-section">
      <button class="refresh-button" id="manual-refresh">
        🔄 Refresh Data Now
      </button>
      <p class="refresh-note">Note: Data automatically refreshes every 30 minutes</p>
    </div>
  </div>
</div>
```

**JavaScript Functions:**
```javascript
function populateDataInfo() {
  // Repository info
  document.getElementById('info-repo').textContent = leaderboardData.repository || 'N/A';
  document.getElementById('info-start-date').textContent = leaderboardData.startDate;
  
  // Timestamps
  const lastUpdated = new Date(leaderboardData.lastUpdated);
  document.getElementById('info-last-updated').textContent = lastUpdated.toLocaleString();
  
  const nextRefresh = new Date(lastUpdated.getTime() + 30 * 60 * 1000);
  document.getElementById('info-next-refresh').textContent = nextRefresh.toLocaleString();
  
  // Data summary
  if (leaderboardData.rawData) {
    document.getElementById('info-total-prs').textContent = leaderboardData.rawData.pullRequests.length;
    document.getElementById('info-total-comments').textContent = leaderboardData.rawData.comments.length;
  }
  
  const allContributors = new Set();
  ['daily', 'weekly', 'monthly', 'overall'].forEach(period => {
    leaderboardData[period].forEach(c => allContributors.add(c.username));
  });
  document.getElementById('info-total-contributors').textContent = allContributors.size;
}

// Toggle panel
document.getElementById('toggle-data-info').addEventListener('click', () => {
  const content = document.getElementById('data-info-content');
  const arrow = document.querySelector('.toggle-info .arrow');
  
  if (content.style.display === 'none') {
    content.style.display = 'block';
    arrow.textContent = '▲';
    populateDataInfo();
  } else {
    content.style.display = 'none';
    arrow.textContent = '▼';
  }
});

// Manual refresh
document.getElementById('manual-refresh').addEventListener('click', async () => {
  const button = document.getElementById('manual-refresh');
  button.disabled = true;
  button.textContent = '⏳ Refreshing...';
  
  try {
    const response = await fetch('/api/admin/refresh', { method: 'POST' });
    if (response.ok) {
      // Wait a few seconds then reload data
      setTimeout(() => {
        fetchLeaderboard();
        button.disabled = false;
        button.textContent = '🔄 Refresh Data Now';
      }, 5000);
    }
  } catch (error) {
    console.error('Refresh failed:', error);
    button.disabled = false;
    button.textContent = '🔄 Refresh Data Now';
  }
});
```


### 7. Export and Share Functionality

**HTML Structure:**
```html
<div class="action-buttons">
  <button id="export-btn" class="action-button">
    📥 Export
  </button>
  <button id="share-btn" class="action-button">
    🔗 Share View
  </button>
</div>

<!-- Export Modal -->
<div id="export-modal" class="modal" style="display: none;">
  <div class="modal-content">
    <h3>Export Leaderboard Data</h3>
    <button class="export-option" data-format="csv">Export as CSV</button>
    <button class="export-option" data-format="json">Export as JSON</button>
    <button class="close-modal">Cancel</button>
  </div>
</div>

<!-- Share Modal -->
<div id="share-modal" class="modal" style="display: none;">
  <div class="modal-content">
    <h3>Share This View</h3>
    <p>Copy this URL to share the current view with filters and date range:</p>
    <input type="text" id="share-url" readonly>
    <button id="copy-url">Copy URL</button>
    <button class="close-modal">Close</button>
  </div>
</div>
```

**Export Functions:**
```javascript
function exportData(format) {
  const contributors = applyFilters(leaderboardData[currentPeriod]);
  const dateRange = state.dateRanges[currentPeriod];
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `leaderboard-${currentPeriod}-${timestamp}.${format}`;
  
  if (format === 'csv') {
    const csv = generateCSV(contributors);
    downloadFile(csv, filename, 'text/csv');
  } else if (format === 'json') {
    const json = JSON.stringify({
      metadata: {
        period: currentPeriod,
        dateRange: dateRange,
        exportDate: new Date().toISOString(),
        repository: leaderboardData.repository,
        filters: state.filters
      },
      contributors: contributors
    }, null, 2);
    downloadFile(json, filename, 'application/json');
  }
}

function generateCSV(contributors) {
  const headers = ['Rank', 'Username', 'PRs Opened', 'PRs Merged', 'Comments', 'Total'];
  const rows = contributors.map((c, i) => {
    const total = c.prsOpened + c.prsMerged + c.comments;
    return [i + 1, c.username, c.prsOpened, c.prsMerged, c.comments, total];
  });
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
}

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
```

**Share Functions:**
```javascript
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
  params.set('minActivity', state.filters.minActivityThreshold);
  
  // Date range
  const dateRange = state.dateRanges[currentPeriod];
  if (dateRange) {
    if (currentPeriod === 'overall' && dateRange.end) {
      params.set('endDate', dateRange.end.toISOString().split('T')[0]);
    } else if (dateRange) {
      params.set('date', dateRange.toISOString().split('T')[0]);
    }
  }
  
  // Sorting
  params.set('sortBy', state.sorting.column);
  params.set('sortDir', state.sorting.direction);
  
  url.search = params.toString();
  return url.toString();
}

function loadStateFromURL() {
  const params = new URLSearchParams(window.location.search);
  
  // Period
  if (params.has('period')) {
    currentPeriod = params.get('period');
  }
  
  // Filters
  if (params.has('search')) {
    state.filters.searchTerm = params.get('search');
    document.getElementById('search-filter').value = state.filters.searchTerm;
  }
  if (params.has('filterPRsOpened')) {
    state.filters.activityTypes.prsOpened = params.get('filterPRsOpened') === 'true';
  }
  if (params.has('filterPRsMerged')) {
    state.filters.activityTypes.prsMerged = params.get('filterPRsMerged') === 'true';
  }
  if (params.has('filterComments')) {
    state.filters.activityTypes.comments = params.get('filterComments') === 'true';
  }
  if (params.has('minActivity')) {
    state.filters.minActivityThreshold = parseInt(params.get('minActivity'));
  }
  
  // Date range
  if (params.has('date')) {
    const date = new Date(params.get('date'));
    state.dateRanges[currentPeriod] = date;
  }
  if (params.has('endDate') && currentPeriod === 'overall') {
    state.dateRanges.overall.end = new Date(params.get('endDate'));
  }
  
  // Sorting
  if (params.has('sortBy')) {
    state.sorting.column = params.get('sortBy');
  }
  if (params.has('sortDir')) {
    state.sorting.direction = params.get('sortDir');
  }
}

// Event listeners
document.getElementById('share-btn').addEventListener('click', () => {
  const url = generateShareURL();
  document.getElementById('share-url').value = url;
  document.getElementById('share-modal').style.display = 'flex';
});

document.getElementById('copy-url').addEventListener('click', () => {
  const input = document.getElementById('share-url');
  input.select();
  document.execCommand('copy');
  alert('URL copied to clipboard!');
});
```


## Data Models

### Enhanced Leaderboard Response

The backend needs to include raw data for client-side recalculation:

```javascript
{
  lastUpdated: "2024-10-02T10:30:00Z",
  startDate: "2024-10-01",
  repository: "owner/repo",
  
  // Existing leaderboards
  daily: [...],
  weekly: [...],
  monthly: [...],
  overall: [...],
  
  // New: Raw data for client-side filtering
  rawData: {
    pullRequests: [
      {
        number: 123,
        author: "username",
        createdAt: "2024-10-15T10:00:00Z",
        mergedBy: "reviewer",
        mergedAt: "2024-10-16T14:30:00Z",
        merged: true
      }
    ],
    comments: [
      {
        prNumber: 123,
        author: "commenter",
        createdAt: "2024-10-15T12:00:00Z"
      }
    ]
  }
}
```

### Frontend State Model

```javascript
{
  leaderboardData: {
    lastUpdated: "...",
    startDate: "...",
    repository: "...",
    daily: [...],
    weekly: [...],
    monthly: [...],
    overall: [...],
    rawData: { pullRequests: [...], comments: [...] }
  },
  
  currentPeriod: "daily",
  
  filters: {
    searchTerm: "",
    activityTypes: {
      prsOpened: true,
      prsMerged: true,
      comments: true
    },
    minActivityThreshold: 0
  },
  
  dateRanges: {
    daily: null,
    weekly: null,
    monthly: null,
    overall: { start: null, end: null }
  },
  
  sorting: {
    column: "rank",
    direction: "asc"
  },
  
  charts: {
    showAllContributors: false
  }
}
```

## Backend Changes

### Modified Storage Service

The storage service needs to save both calculated leaderboards and raw data:

```javascript
// services/storage.js
async function saveLeaderboard(leaderboardData, rawData) {
  const data = {
    ...leaderboardData,
    rawData: rawData
  };
  
  await fs.writeFile(
    path.join(__dirname, '../data/leaderboard.json'),
    JSON.stringify(data, null, 2)
  );
}
```

### Modified Scheduler Service

```javascript
// services/scheduler.js
async refreshData() {
  const rawData = await this.githubService.collectActivityData();
  const leaderboards = this.calculatorService.calculateLeaderboards(rawData, this.startDate);
  
  // Save both leaderboards and raw data
  await this.storageService.saveLeaderboard(leaderboards, rawData);
}
```

## Error Handling

### Client-Side Errors

**Chart Rendering Failures:**
- Catch Chart.js errors and display fallback message
- Log errors to console for debugging
- Provide "Retry" button

**Date Range Validation:**
- Validate dates are within START_DATE to today
- Show error message for invalid ranges
- Reset to default on validation failure

**Export Failures:**
- Catch file download errors
- Show user-friendly error message
- Offer alternative format

### Backend Errors

**Raw Data Too Large:**
- If raw data exceeds reasonable size (>5MB), consider pagination
- Implement compression for large datasets
- Add warning in UI if data is truncated

## Performance Considerations

**Chart Rendering:**
- Debounce chart updates when filters change rapidly
- Destroy and recreate charts only when necessary
- Use Chart.js animation: false for better performance with large datasets

**Table Rendering:**
- Implement virtual scrolling for >100 contributors
- Use document fragments for batch DOM updates
- Debounce filter application (300ms delay)

**Memory Management:**
- Store only one copy of raw data
- Clean up chart instances on tab switch
- Use weak references where possible

**Bundle Size:**
- Chart.js from CDN (~200KB)
- No additional dependencies
- Total additional JS: ~15KB (minified)


## Testing Strategy

### Unit Tests

**Filter Functions:**
- Test search filter with various inputs (case-insensitive, partial matches)
- Test activity type filters with different combinations
- Test threshold filter with edge cases (0, max value)
- Test filter combinations

**Date Range Calculations:**
- Test daily range calculation for various dates
- Test weekly range calculation (Monday start)
- Test monthly range calculation (month boundaries)
- Test overall range with custom end dates
- Test edge cases (leap years, DST transitions)

**Sorting Functions:**
- Test sorting by each column (ascending/descending)
- Test sorting with tied values
- Test sorting with missing data

**Export Functions:**
- Test CSV generation with various data sets
- Test JSON export structure
- Test filename generation

### Integration Tests

**Filter + Chart Updates:**
- Verify charts update when filters change
- Verify chart data matches filtered table data
- Test "Show All" toggle

**Date Range + Recalculation:**
- Verify leaderboard recalculates for custom dates
- Verify date picker constraints (min/max dates)
- Test date range persistence across tab switches

**URL State Management:**
- Test URL generation with various state combinations
- Test state restoration from URL
- Test URL sharing and loading

### Manual Testing Checklist

**Filtering:**
- [ ] Search filter works in real-time
- [ ] Activity type checkboxes filter correctly
- [ ] Threshold slider updates table
- [ ] Clear filters button resets all filters
- [ ] Filter stats display correct counts

**Date Ranges:**
- [ ] Daily picker selects specific day
- [ ] Weekly picker selects correct week
- [ ] Monthly picker selects correct month
- [ ] Overall end date picker works
- [ ] Date constraints prevent invalid selections
- [ ] "Reset" buttons work for each period

**Charts:**
- [ ] Bar chart displays top 10 by default
- [ ] Pie chart shows correct percentages
- [ ] "Show All" toggle works
- [ ] Charts update with filters
- [ ] Charts update with date changes
- [ ] Tooltips show detailed info
- [ ] Charts are responsive on mobile

**Table:**
- [ ] Sorting works for all columns
- [ ] Sort indicators display correctly
- [ ] Color coding reflects activity levels
- [ ] Mini-bars display proportionally
- [ ] Top 3 highlighting maintained
- [ ] Total column calculates correctly
- [ ] Hover effects work

**Data Info Panel:**
- [ ] Panel expands/collapses
- [ ] All info fields populate correctly
- [ ] Manual refresh button works
- [ ] Timestamps display in local timezone

**Export/Share:**
- [ ] CSV export downloads correctly
- [ ] JSON export has correct structure
- [ ] Share URL captures all state
- [ ] Shared URL restores exact view
- [ ] Copy URL button works

**Responsive Design:**
- [ ] Mobile layout switches to cards
- [ ] Charts are readable on mobile
- [ ] Filters are accessible on mobile
- [ ] Date pickers work on mobile

## Visual Design

### Layout Structure

```
┌─────────────────────────────────────────┐
│  Header (existing)                      │
├─────────────────────────────────────────┤
│  Tabs (existing)                        │
├─────────────────────────────────────────┤
│  Date Range Selector (NEW)             │
├─────────────────────────────────────────┤
│  Filter Panel (NEW)                     │
├─────────────────────────────────────────┤
│  Action Buttons (Export/Share) (NEW)   │
├─────────────────────────────────────────┤
│  Charts Section (NEW)                   │
│  ┌─────────────┐  ┌─────────────┐     │
│  │  Bar Chart  │  │  Pie Chart  │     │
│  └─────────────┘  └─────────────┘     │
├─────────────────────────────────────────┤
│  Enhanced Table (ENHANCED)              │
├─────────────────────────────────────────┤
│  Data Info Panel (NEW)                  │
└─────────────────────────────────────────┘
```

### Color Scheme

**Existing Colors (maintain):**
- Gold: #FFD700
- Silver: #C0C0C0
- Bronze: #CD7F32

**New Colors:**
- Filter panel background: #f8f9fa
- Chart colors: Chart.js default palette
- Activity levels:
  - Low: rgba(200, 200, 200, 0.2)
  - Medium: rgba(255, 206, 86, 0.3)
  - High: rgba(75, 192, 192, 0.3)
- Mini-bars: Linear gradient #3498db to #2ecc71

### Responsive Breakpoints

- Desktop: > 1024px (full layout)
- Tablet: 768px - 1024px (stacked charts)
- Mobile: < 768px (card layout, single column charts)

## Security Considerations

**XSS Prevention:**
- All user input (search) is escaped before rendering
- CSV/JSON exports sanitize data
- URL parameters are validated

**Data Privacy:**
- All data is public GitHub data
- No personal information stored
- Export files contain only public usernames

**Rate Limiting:**
- Manual refresh button has cooldown (5 seconds)
- No additional API calls from frontend
- All calculations client-side

## Deployment Notes

**No Backend Changes Required:**
- Only modification: include rawData in leaderboard.json
- Existing endpoints remain unchanged
- No new dependencies on backend

**Frontend Dependencies:**
- Chart.js 4.x from CDN (no npm install needed)
- No build step required
- All code in vanilla JavaScript

**File Size Impact:**
- leaderboard.json will increase (~2-3x size)
- Typical size: 50KB → 150KB
- Still well within reasonable limits

**Browser Compatibility:**
- Chart.js supports all modern browsers
- HTML5 date inputs have good support
- Fallback for older browsers: text input with validation

