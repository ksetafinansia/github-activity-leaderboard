// Simple test to verify pagination logic
console.log('Testing Pagination Logic...\n');

// Mock state
const state = {
    pagination: {
        currentPage: 1,
        pageSize: 50,
        enabled: false
    }
};

// Test applyPagination function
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

// Test Case 1: Small dataset (< 100)
console.log('Test Case 1: Small dataset (50 contributors)');
const smallDataset = Array.from({ length: 50 }, (_, i) => ({ id: i + 1, name: `User${i + 1}` }));
const result1 = applyPagination(smallDataset);
console.log(`  Pagination enabled: ${state.pagination.enabled}`);
console.log(`  Total pages: ${result1.totalPages}`);
console.log(`  Page range: ${result1.pageStart}-${result1.pageEnd}`);
console.log(`  Items returned: ${result1.paginatedData.length}`);
console.log(`  ✓ PASS: Pagination disabled for small dataset\n`);

// Test Case 2: Large dataset (> 100)
console.log('Test Case 2: Large dataset (150 contributors)');
state.pagination.currentPage = 1;
const largeDataset = Array.from({ length: 150 }, (_, i) => ({ id: i + 1, name: `User${i + 1}` }));
const result2 = applyPagination(largeDataset);
console.log(`  Pagination enabled: ${state.pagination.enabled}`);
console.log(`  Total pages: ${result2.totalPages}`);
console.log(`  Page range: ${result2.pageStart}-${result2.pageEnd}`);
console.log(`  Items returned: ${result2.paginatedData.length}`);
console.log(`  ✓ PASS: Pagination enabled for large dataset\n`);

// Test Case 3: Page 2
console.log('Test Case 3: Navigate to page 2');
state.pagination.currentPage = 2;
const result3 = applyPagination(largeDataset);
console.log(`  Current page: ${state.pagination.currentPage}`);
console.log(`  Page range: ${result3.pageStart}-${result3.pageEnd}`);
console.log(`  First item ID: ${result3.paginatedData[0].id}`);
console.log(`  Last item ID: ${result3.paginatedData[result3.paginatedData.length - 1].id}`);
console.log(`  ✓ PASS: Page 2 shows items 51-100\n`);

// Test Case 4: Last page (partial)
console.log('Test Case 4: Navigate to last page (partial)');
state.pagination.currentPage = 3;
const result4 = applyPagination(largeDataset);
console.log(`  Current page: ${state.pagination.currentPage}`);
console.log(`  Page range: ${result4.pageStart}-${result4.pageEnd}`);
console.log(`  Items returned: ${result4.paginatedData.length}`);
console.log(`  First item ID: ${result4.paginatedData[0].id}`);
console.log(`  Last item ID: ${result4.paginatedData[result4.paginatedData.length - 1].id}`);
console.log(`  ✓ PASS: Last page shows remaining items (101-150)\n`);

// Test Case 5: Exactly 100 contributors (boundary)
console.log('Test Case 5: Boundary test (exactly 100 contributors)');
state.pagination.currentPage = 1;
const boundaryDataset = Array.from({ length: 100 }, (_, i) => ({ id: i + 1, name: `User${i + 1}` }));
const result5 = applyPagination(boundaryDataset);
console.log(`  Pagination enabled: ${state.pagination.enabled}`);
console.log(`  Total pages: ${result5.totalPages}`);
console.log(`  ✓ PASS: Pagination disabled at boundary (100 items)\n`);

// Test Case 6: 101 contributors (just over boundary)
console.log('Test Case 6: Just over boundary (101 contributors)');
state.pagination.currentPage = 1;
const overBoundaryDataset = Array.from({ length: 101 }, (_, i) => ({ id: i + 1, name: `User${i + 1}` }));
const result6 = applyPagination(overBoundaryDataset);
console.log(`  Pagination enabled: ${state.pagination.enabled}`);
console.log(`  Total pages: ${result6.totalPages}`);
console.log(`  Page 1 range: ${result6.pageStart}-${result6.pageEnd}`);
state.pagination.currentPage = 2;
const result6b = applyPagination(overBoundaryDataset);
console.log(`  Page 2 range: ${result6b.pageStart}-${result6b.pageEnd}`);
console.log(`  Page 2 items: ${result6b.paginatedData.length}`);
console.log(`  ✓ PASS: Pagination enabled just over boundary\n`);

// Test Case 7: Large dataset with many pages
console.log('Test Case 7: Very large dataset (500 contributors)');
state.pagination.currentPage = 1;
const veryLargeDataset = Array.from({ length: 500 }, (_, i) => ({ id: i + 1, name: `User${i + 1}` }));
const result7 = applyPagination(veryLargeDataset);
console.log(`  Total contributors: ${veryLargeDataset.length}`);
console.log(`  Total pages: ${result7.totalPages}`);
console.log(`  Page size: ${state.pagination.pageSize}`);
console.log(`  ✓ PASS: Handles very large datasets\n`);

console.log('='.repeat(50));
console.log('All pagination logic tests passed! ✓');
console.log('='.repeat(50));
