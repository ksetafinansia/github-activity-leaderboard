// Global state
let leaderboardData = null;
let currentPeriod = 'daily';

// DOM elements
const timestampEl = document.getElementById('timestamp');
const loadingEl = document.getElementById('loading');
const leaderboardContainer = document.getElementById('leaderboard-container');
const leaderboardBody = document.getElementById('leaderboard-body');
const tabs = document.querySelectorAll('.tab');

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    fetchLeaderboard();

    // Auto-refresh every 30 minutes
    setInterval(fetchLeaderboard, 30 * 60 * 1000);
});

// Initialize tab click handlers
function initializeTabs() {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const period = tab.dataset.period;
            switchTab(period);
        });
    });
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

        // Render current period
        renderLeaderboard(currentPeriod);

        showLoading(false);
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        showError(error.message || 'Failed to load leaderboard data. Please try again later.');
        showLoading(false);
    }
}

// Render leaderboard for selected period
function renderLeaderboard(period) {
    if (!leaderboardData || !leaderboardData[period]) {
        showError('No data available for this period.');
        return;
    }

    const contributors = leaderboardData[period];

    // Clear existing rows
    leaderboardBody.innerHTML = '';

    // Check if there's any data
    if (contributors.length === 0) {
        leaderboardBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No activity in this period</td></tr>';
        return;
    }

    // Create rows for each contributor
    contributors.forEach(contributor => {
        const row = document.createElement('tr');

        // Apply top 3 highlighting
        highlightTopThree(row, contributor.rank);

        row.innerHTML = `
      <td class="rank">${contributor.rank}</td>
      <td class="username">${escapeHtml(contributor.username)}</td>
      <td>${contributor.prsOpened}</td>
      <td>${contributor.prsMerged}</td>
      <td>${contributor.comments}</td>
    `;

        leaderboardBody.appendChild(row);
    });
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

    // Update current period and render
    currentPeriod = period;

    if (leaderboardData) {
        renderLeaderboard(period);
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
    if (show) {
        loadingEl.style.display = 'flex';
        leaderboardContainer.style.display = 'none';
    } else {
        loadingEl.style.display = 'none';
        leaderboardContainer.style.display = 'block';
    }
}

// Show error message
function showError(message) {
    leaderboardBody.innerHTML = `
    <tr>
      <td colspan="5" style="text-align: center; color: #e74c3c; padding: 2rem;">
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
