/**
 * Business Expense Dashboard
 * Stores data in localStorage, no network calls
 */

// ============================================
// Constants
// ============================================

const STORAGE_KEY = 'expense_dashboard_data';

// Category colors (validated for accessibility)
const CATEGORY_COLORS = {
  'Travel': '#2563eb',
  'Meals': '#7c3aed',
  'Office Supplies': '#db2777',
  'Software': '#ea580c',
  'Marketing': '#ca8a04',
  'Utilities': '#16a34a',
  'Other': '#64748b'
};

// All available categories
const CATEGORIES = Object.keys(CATEGORY_COLORS);

// Sample data for first load
const SAMPLE_EXPENSES = [
  { id: crypto.randomUUID(), description: 'Flight to Chicago', amount: 45000, category: 'Travel', date: getRecentDate(45) },
  { id: crypto.randomUUID(), description: 'Client lunch', amount: 8500, category: 'Meals', date: getRecentDate(12) },
  { id: crypto.randomUUID(), description: 'Printer paper', amount: 3200, category: 'Office Supplies', date: getRecentDate(8) },
  { id: crypto.randomUUID(), description: 'Adobe subscription', amount: 5500, category: 'Software', date: getRecentDate(5) },
  { id: crypto.randomUUID(), description: 'Google Ads', amount: 20000, category: 'Marketing', date: getRecentDate(20) },
  { id: crypto.randomUUID(), description: 'Electric bill', amount: 18000, category: 'Utilities', date: getRecentDate(15) },
  { id: crypto.randomUUID(), description: 'Uber to airport', amount: 4500, category: 'Travel', date: getRecentDate(3) },
  { id: crypto.randomUUID(), description: 'Team dinner', amount: 22000, category: 'Meals', date: getRecentDate(1) }
];

// ============================================
// Utility Functions
// ============================================

/**
 * Generate a date string N days in the past
 */
function getRecentDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

/**
 * Format cents to dollar string
 */
function formatCurrency(cents) {
  return '$' + (cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Format date string for display
 */
function formatDate(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Check if date is in current month
 */
function isCurrentMonth(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

// ============================================
// Data Layer
// ============================================

/**
 * Load expenses from localStorage
 */
function loadExpenses() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading expenses:', e);
  }
  return null;
}

/**
 * Save expenses to localStorage
 */
function saveExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (e) {
    console.error('Error saving expenses:', e);
  }
}

/**
 * Initialize with sample data if first load
 */
function initializeData() {
  let expenses = loadExpenses();

  if (expenses === null) {
    // First load - use sample data
    expenses = SAMPLE_EXPENSES;
    saveExpenses(expenses);
    showSampleBadge(true);
  } else {
    // Check if using sample data (all IDs match sample)
    const sampleIds = new Set(SAMPLE_EXPENSES.map(e => e.id));
    const isSampleData = expenses.length > 0 &&
      expenses.every(e => sampleIds.has(e.id)) &&
      expenses.length === SAMPLE_EXPENSES.length;
    showSampleBadge(isSampleData);
  }

  return expenses;
}

/**
 * Show/hide sample data badge
 */
function showSampleBadge(show) {
  const badge = document.getElementById('sample-badge');
  if (badge) {
    badge.hidden = !show;
  }
}

// ============================================
// Application State
// ============================================

let expenses = [];
let currentFilter = 'all';

// ============================================
// Rendering Functions
// ============================================

/**
 * Render summary cards
 */
function renderSummary() {
  // Total expenses
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  document.getElementById('total-expenses').textContent = formatCurrency(total);

  // This month
  const monthTotal = expenses
    .filter(e => isCurrentMonth(e.date))
    .reduce((sum, e) => sum + e.amount, 0);
  document.getElementById('month-expenses').textContent = formatCurrency(monthTotal);

  // Unique categories in use
  const uniqueCategories = new Set(expenses.map(e => e.category));
  document.getElementById('category-count').textContent = uniqueCategories.size;
}

/**
 * Render category filter dropdown
 */
function renderCategoryFilter() {
  const select = document.getElementById('category-filter');

  // Get categories that have expenses
  const usedCategories = [...new Set(expenses.map(e => e.category))].sort();

  // Build options
  let html = '<option value="all">All Categories</option>';
  usedCategories.forEach(cat => {
    html += `<option value="${cat}"${currentFilter === cat ? ' selected' : ''}>${cat}</option>`;
  });

  select.innerHTML = html;
}

/**
 * Render filtered total
 */
function renderFilteredTotal() {
  const filtered = currentFilter === 'all'
    ? expenses
    : expenses.filter(e => e.category === currentFilter);

  const filteredSum = filtered.reduce((sum, e) => sum + e.amount, 0);
  document.getElementById('filtered-total-value').textContent = formatCurrency(filteredSum);
}

/**
 * Render expense table
 */
function renderExpenseList() {
  const tbody = document.getElementById('expense-tbody');
  const emptyState = document.getElementById('empty-state');

  // Filter expenses
  const filtered = currentFilter === 'all'
    ? expenses
    : expenses.filter(e => e.category === currentFilter);

  // Sort by date (newest first)
  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (sorted.length === 0) {
    tbody.innerHTML = '';
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  tbody.innerHTML = sorted.map(expense => `
    <tr data-id="${expense.id}">
      <td>${formatDate(expense.date)}</td>
      <td>${escapeHtml(expense.description)}</td>
      <td>
        <span class="category-badge" data-category="${expense.category}">
          ${expense.category}
        </span>
      </td>
      <td class="text-right">${formatCurrency(expense.amount)}</td>
      <td class="text-center">
        <button class="btn btn-danger" onclick="deleteExpense('${expense.id}')" aria-label="Delete expense">
          Delete
        </button>
      </td>
    </tr>
  `).join('');
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Render horizontal bar chart
 */
function renderChart() {
  const svg = document.getElementById('expense-chart');
  const container = svg.parentElement;

  // Get container dimensions
  const containerWidth = container.clientWidth;
  const containerHeight = Math.max(container.clientHeight, 200);

  // Calculate category totals
  const categoryTotals = {};
  expenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  // Convert to sorted array (by value, descending)
  const data = Object.entries(categoryTotals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  // If filtered, highlight filtered category
  const isFiltered = currentFilter !== 'all';

  if (data.length === 0) {
    svg.innerHTML = `
      <text x="${containerWidth / 2}" y="${containerHeight / 2}"
            text-anchor="middle" fill="#64748b" font-size="14">
        No expense data
      </text>
    `;
    svg.setAttribute('viewBox', `0 0 ${containerWidth} ${containerHeight}`);
    return;
  }

  // Chart dimensions
  const margin = { top: 10, right: 80, bottom: 10, left: 100 };
  const width = containerWidth - margin.left - margin.right;
  const height = Math.max(data.length * 40, 160);
  const barHeight = 24;
  const barGap = 16;

  // Find max value for scaling
  const maxValue = Math.max(...data.map(d => d.total));

  // Build SVG content
  let svgContent = '';

  data.forEach((d, i) => {
    const y = i * (barHeight + barGap);
    const barWidth = maxValue > 0 ? (d.total / maxValue) * width : 0;
    const color = CATEGORY_COLORS[d.category] || '#64748b';
    const opacity = isFiltered && d.category !== currentFilter ? 0.3 : 1;

    // Category label
    svgContent += `
      <text
        x="${margin.left - 8}"
        y="${margin.top + y + barHeight / 2 + 4}"
        text-anchor="end"
        fill="#1e293b"
        font-size="13"
        opacity="${opacity}"
      >${d.category}</text>
    `;

    // Bar with rounded right end
    svgContent += `
      <rect
        x="${margin.left}"
        y="${margin.top + y}"
        width="${Math.max(barWidth, 4)}"
        height="${barHeight}"
        fill="${color}"
        rx="4"
        opacity="${opacity}"
        class="chart-bar"
        data-category="${d.category}"
        data-value="${d.total}"
      />
    `;

    // Value label at end of bar
    svgContent += `
      <text
        x="${margin.left + barWidth + 8}"
        y="${margin.top + y + barHeight / 2 + 4}"
        text-anchor="start"
        fill="#64748b"
        font-size="12"
        font-weight="500"
        opacity="${opacity}"
      >${formatCurrency(d.total)}</text>
    `;
  });

  // Set viewBox and content
  const totalHeight = margin.top + data.length * (barHeight + barGap) + margin.bottom;
  svg.setAttribute('viewBox', `0 0 ${containerWidth} ${totalHeight}`);
  svg.style.height = totalHeight + 'px';
  svg.innerHTML = svgContent;

  // Add hover interactions
  addChartInteractions();
}

/**
 * Add hover interactions to chart bars
 */
function addChartInteractions() {
  const tooltip = document.getElementById('chart-tooltip');
  const bars = document.querySelectorAll('.chart-bar');

  bars.forEach(bar => {
    bar.style.cursor = 'pointer';
    bar.style.transition = 'opacity 0.15s ease';

    bar.addEventListener('mouseenter', (e) => {
      const category = bar.dataset.category;
      const value = parseInt(bar.dataset.value, 10);

      tooltip.textContent = `${category}: ${formatCurrency(value)}`;
      tooltip.hidden = false;

      // Position tooltip
      const rect = bar.getBoundingClientRect();
      tooltip.style.left = (rect.right + 8) + 'px';
      tooltip.style.top = (rect.top + rect.height / 2 - 14) + 'px';
    });

    bar.addEventListener('mouseleave', () => {
      tooltip.hidden = true;
    });

    bar.addEventListener('click', () => {
      // Click to filter
      const category = bar.dataset.category;
      currentFilter = currentFilter === category ? 'all' : category;
      document.getElementById('category-filter').value = currentFilter;
      renderAll();
    });
  });
}

/**
 * Re-render all components
 */
function renderAll() {
  renderSummary();
  renderCategoryFilter();
  renderFilteredTotal();
  renderExpenseList();
  renderChart();
}

// ============================================
// Actions
// ============================================

/**
 * Add a new expense
 */
function addExpense(formData) {
  const expense = {
    id: crypto.randomUUID(),
    description: formData.description.trim(),
    amount: Math.round(parseFloat(formData.amount) * 100), // Convert to cents
    category: formData.category,
    date: formData.date
  };

  expenses.push(expense);
  saveExpenses(expenses);

  // No longer using pure sample data
  showSampleBadge(false);

  renderAll();
}

/**
 * Delete an expense by ID
 */
function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses(expenses);

  // Check if back to empty
  if (expenses.length === 0) {
    showSampleBadge(false);
  }

  renderAll();
}

// ============================================
// Event Handlers
// ============================================

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const formData = {
    description: form.description.value,
    amount: form.amount.value,
    category: form.category.value,
    date: form.date.value
  };

  // Validate
  if (!formData.description || !formData.amount || !formData.category || !formData.date) {
    return;
  }

  addExpense(formData);
  form.reset();

  // Set date to today
  form.date.value = new Date().toISOString().split('T')[0];
}

/**
 * Handle filter change
 */
function handleFilterChange(e) {
  currentFilter = e.target.value;
  renderFilteredTotal();
  renderExpenseList();
  renderChart();
}

/**
 * Handle window resize for chart
 */
let resizeTimeout;
function handleResize() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    renderChart();
  }, 150);
}

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Load data
  expenses = initializeData();

  // Set default date to today
  const dateInput = document.getElementById('expense-date');
  dateInput.value = new Date().toISOString().split('T')[0];

  // Wire up event handlers
  document.getElementById('expense-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('category-filter').addEventListener('change', handleFilterChange);
  window.addEventListener('resize', handleResize);

  // Initial render
  renderAll();
});
