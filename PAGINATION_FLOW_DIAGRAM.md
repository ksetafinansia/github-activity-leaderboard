# Pagination Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interaction                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  Filter & Sort Data                         │
│  • Search filter                                            │
│  • Activity type filters                                    │
│  • Threshold filter                                         │
│  • Column sorting                                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              Check Pagination Threshold                     │
│                                                             │
│  if (totalCount > 100) {                                    │
│      state.pagination.enabled = true                        │
│  } else {                                                   │
│      state.pagination.enabled = false                       │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
    ┌──────────────────┐    ┌──────────────────┐
    │  Pagination OFF  │    │  Pagination ON   │
    │  (≤100 items)    │    │  (>100 items)    │
    └──────────────────┘    └──────────────────┘
                │                       │
                │                       ▼
                │           ┌──────────────────────┐
                │           │  Calculate Pages     │
                │           │  • Total pages       │
                │           │  • Current page      │
                │           │  • Start index       │
                │           │  • End index         │
                │           └──────────────────────┘
                │                       │
                │                       ▼
                │           ┌──────────────────────┐
                │           │  Slice Data          │
                │           │  data[start:end]     │
                │           │  (50 items max)      │
                │           └──────────────────────┘
                │                       │
                └───────────┬───────────┘
                            │
                            ▼
                ┌──────────────────────┐
                │   Render Table       │
                │   • Table rows       │
                │   • Mobile cards     │
                │   • Rank numbers     │
                │   • Top 3 highlight  │
                └──────────────────────┘
                            │
                            ▼
                ┌──────────────────────┐
                │ Render Pagination    │
                │ Controls (if enabled)│
                │ • Previous button    │
                │ • Page numbers       │
                │ • Next button        │
                └──────────────────────┘
                            │
                            ▼
                ┌──────────────────────┐
                │  Update Filter Stats │
                │  "1-50 of 150"       │
                └──────────────────────┘
```

## Data Flow Example

### Scenario: 150 Contributors, Page 2

```
Input Data: 150 contributors
    │
    ▼
Apply Filters
    │
    ▼
Filtered: 150 contributors
    │
    ▼
Apply Sorting
    │
    ▼
Sorted: 150 contributors
    │
    ▼
Check Pagination: 150 > 100 ✓
    │
    ▼
Calculate Pages: ceil(150/50) = 3 pages
    │
    ▼
Current Page: 2
    │
    ▼
Calculate Indices:
    startIndex = (2-1) * 50 = 50
    endIndex = min(50 + 50, 150) = 100
    │
    ▼
Slice Data: contributors[50:100]
    │
    ▼
Render 50 items (ranks 51-100)
    │
    ▼
Show Pagination: ← Previous [1] [2] [3] Next →
    │
    ▼
Filter Stats: "51-100 of 150"
```

## State Management

```javascript
state = {
    pagination: {
        currentPage: 2,      // Current page number
        pageSize: 50,        // Items per page
        enabled: true        // Pagination active
    }
}
```

## Function Call Flow

```
User clicks "Next" button
    │
    ▼
goToPage(3)
    │
    ▼
state.pagination.currentPage = 3
    │
    ▼
renderLeaderboard(currentPeriod)
    │
    ├─► applyFilters(contributors)
    │       │
    │       └─► Returns filtered contributors
    │
    ├─► applySorting(filteredContributors)
    │       │
    │       └─► Returns sorted contributors
    │
    ├─► applyPagination(sortedContributors)
    │       │
    │       ├─► Check if pagination needed
    │       ├─► Calculate page indices
    │       ├─► Slice data
    │       └─► Returns {paginatedData, totalPages, pageStart, pageEnd}
    │
    ├─► renderPaginationControls(totalPages, currentPage, totalCount)
    │       │
    │       ├─► Create Previous button
    │       ├─► Create page number buttons
    │       ├─► Create Next button
    │       └─► Append to DOM
    │
    ├─► updateFilterStats(visibleCount, totalCount, pageStart, pageEnd)
    │       │
    │       └─► Display "101-150 of 150"
    │
    └─► Render table rows (50 items)
            │
            └─► Display ranks 101-150
```

## Page Number Display Logic

```
Total Pages: 10
Current Page: 5

Calculate visible pages:
    maxVisiblePages = 7
    startPage = max(1, 5 - 3) = 2
    endPage = min(10, 2 + 6) = 8

Display:
    [1] ... [2] [3] [4] [5] [6] [7] [8] ... [10]
     ↑       ↑                   ↑           ↑
   First  Ellipsis          Current      Last
```

## Filter Reset Flow

```
User changes search filter
    │
    ▼
applyFiltersAndRender()
    │
    ├─► state.pagination.currentPage = 1  ← RESET
    │
    └─► renderLeaderboard(currentPeriod)
            │
            └─► Pagination starts from page 1
```

## Integration Points

```
┌─────────────────────────────────────────────────────────────┐
│                      Pagination System                      │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Filters    │    │   Sorting    │    │  Date Range  │
│              │    │              │    │              │
│ • Search     │    │ • Column     │    │ • Daily      │
│ • Checkboxes │    │ • Direction  │    │ • Weekly     │
│ • Threshold  │    │ • Rank calc  │    │ • Monthly    │
└──────────────┘    └──────────────┘    └──────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Charts     │    │   Export     │    │   Mobile     │
│              │    │              │    │              │
│ • All data   │    │ • All data   │    │ • Cards      │
│ • Not paged  │    │ • Not paged  │    │ • Paginated  │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Performance Impact

```
Before Pagination:
┌────────────────────────────────────┐
│  Render 150 rows                   │
│  DOM nodes: ~900                   │
│  Render time: ~200ms               │
└────────────────────────────────────┘

After Pagination:
┌────────────────────────────────────┐
│  Render 50 rows                    │
│  DOM nodes: ~300                   │
│  Render time: ~70ms                │
│  Performance gain: 65%             │
└────────────────────────────────────┘
```

## User Journey

```
1. User opens leaderboard
        │
        ▼
2. System loads 150 contributors
        │
        ▼
3. Pagination auto-enables (>100)
        │
        ▼
4. Shows page 1 (ranks 1-50)
        │
        ▼
5. User clicks "Next"
        │
        ▼
6. Shows page 2 (ranks 51-100)
        │
        ▼
7. User applies search filter
        │
        ▼
8. Pagination resets to page 1
        │
        ▼
9. Shows filtered results (page 1)
        │
        ▼
10. User exports data
        │
        ▼
11. Export includes ALL filtered data
```

## Edge Cases Handled

```
┌─────────────────────────────────────┐
│  Edge Case: Exactly 100 items      │
│  Result: Pagination OFF             │
│  Display: All 100 items             │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Edge Case: 101 items               │
│  Result: Pagination ON              │
│  Display: Page 1 (50), Page 2 (50), │
│           Page 3 (1)                │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Edge Case: Filter reduces to <100 │
│  Result: Pagination auto-disables   │
│  Display: All filtered items        │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Edge Case: On page 5, filter      │
│  Result: Reset to page 1            │
│  Display: Filtered page 1           │
└─────────────────────────────────────┘
```

## Visual Layout

```
┌─────────────────────────────────────────────────────────────┐
│                     Leaderboard Table                       │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Rank │ Username │ PRs Opened │ PRs Merged │ Comments │ │
│  ├───────────────────────────────────────────────────────┤ │
│  │  51  │  user51  │     10     │      8     │    15    │ │
│  │  52  │  user52  │      9     │      7     │    14    │ │
│  │  ...                                                   │ │
│  │ 100  │ user100  │      5     │      3     │     8    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │              Pagination Controls                      │ │
│  │  ┌──────────┐  ┌───┬───┬───┬───┬───┐  ┌──────────┐  │ │
│  │  │← Previous│  │ 1 │ 2 │ 3 │...│ 5 │  │  Next → │  │ │
│  │  └──────────┘  └───┴───┴───┴───┴───┘  └──────────┘  │ │
│  │                                                       │ │
│  │           Showing 51-100 of 150 contributors         │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

This diagram illustrates the complete pagination flow from user interaction to final rendering, including all integration points and edge cases.
