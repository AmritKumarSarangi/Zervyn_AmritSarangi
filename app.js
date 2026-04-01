/* ========================================
   Zorvyn — Fintech Dashboard Application
   ======================================== */

// ==========================================
// State Management
// ==========================================

const defaultTransactions = [
  { id: 1,  date: '2026-03-28', category: 'Salary',        amount: 5200.00, type: 'income'  },
  { id: 2,  date: '2026-03-27', category: 'Food',           amount: 85.40,   type: 'expense' },
  { id: 3,  date: '2026-03-26', category: 'Transport',      amount: 42.00,   type: 'expense' },
  { id: 4,  date: '2026-03-25', category: 'Entertainment',  amount: 120.00,  type: 'expense' },
  { id: 5,  date: '2026-03-24', category: 'Freelance',      amount: 1800.00, type: 'income'  },
  { id: 6,  date: '2026-03-23', category: 'Utilities',      amount: 210.00,  type: 'expense' },
  { id: 7,  date: '2026-03-22', category: 'Shopping',       amount: 340.00,  type: 'expense' },
  { id: 8,  date: '2026-03-21', category: 'Health',         amount: 150.00,  type: 'expense' },
  { id: 9,  date: '2026-03-20', category: 'Investment',     amount: 3000.00, type: 'income'  },
  { id: 10, date: '2026-03-19', category: 'Food',           amount: 62.30,   type: 'expense' },
  { id: 11, date: '2026-03-18', category: 'Transport',      amount: 28.50,   type: 'expense' },
  { id: 12, date: '2026-03-17', category: 'Salary',         amount: 5200.00, type: 'income'  },
  { id: 13, date: '2026-03-16', category: 'Food',           amount: 95.00,   type: 'expense' },
  { id: 14, date: '2026-03-15', category: 'Entertainment',  amount: 65.00,   type: 'expense' },
  { id: 15, date: '2026-03-14', category: 'Shopping',       amount: 450.00,  type: 'expense' },
  { id: 16, date: '2026-03-13', category: 'Freelance',      amount: 2400.00, type: 'income'  },
  { id: 17, date: '2026-03-12', category: 'Utilities',      amount: 180.00,  type: 'expense' },
  { id: 18, date: '2026-03-11', category: 'Food',           amount: 110.50,  type: 'expense' },
  { id: 19, date: '2026-03-10', category: 'Health',         amount: 320.00,  type: 'expense' },
  { id: 20, date: '2026-03-09', category: 'Investment',     amount: 640.00,  type: 'income'  },
  { id: 21, date: '2026-03-08', category: 'Transport',      amount: 55.00,   type: 'expense' },
  { id: 22, date: '2026-03-07', category: 'Food',           amount: 78.20,   type: 'expense' },
  { id: 23, date: '2026-03-06', category: 'Shopping',       amount: 210.00,  type: 'expense' },
  { id: 24, date: '2026-03-05', category: 'Other',          amount: 45.00,   type: 'expense' },
];

const savedTransactions = localStorage.getItem('zorvyn-transactions');

const state = {
  currentPage: 'dashboard',
  currentRole: 'admin', // 'admin' | 'viewer'
  theme: localStorage.getItem('zorvyn-theme') || 'light',
  sortColumn: null,
  sortDirection: 'asc',
  editingId: null,
  transactions: savedTransactions ? JSON.parse(savedTransactions) : defaultTransactions
};

function saveTransactionsToStorage() {
  localStorage.setItem('zorvyn-transactions', JSON.stringify(state.transactions));
}


// Chart instances
let lineChart = null;
let pieChart = null;
let insightsBarChart = null;
let insightsDoughnut = null;

// ==========================================
// Initialization
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme);
  updateRoleUI();
  renderTransactions();
  initCharts();
  updateSummaryCards();
  updateInsights();
  animateComparisonBars();

  // Close role dropdown on outside click
  document.addEventListener('click', (e) => {
    const switcher = document.querySelector('.role-switcher');
    if (!switcher.contains(e.target)) {
      document.getElementById('roleDropdown').classList.remove('open');
    }
  });

  // Set default date for form
  document.getElementById('txDate').valueAsDate = new Date();
});

// ==========================================
// Navigation
// ==========================================

function navigateTo(page) {
  state.currentPage = page;

  // Update sidebar active state
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  // Update page visibility
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const targetPage = document.getElementById(`page-${page}`);
  if (targetPage) {
    targetPage.classList.add('active');
    // Re-trigger animation
    targetPage.style.animation = 'none';
    targetPage.offsetHeight; // force reflow
    targetPage.style.animation = '';
  }

  // Update navbar title
  const titles = { dashboard: 'Dashboard', transactions: 'Transactions', insights: 'Insights', settings: 'Settings', help: 'Help Center' };
  document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

  // Resize charts when navigating
  setTimeout(() => {
    if (page === 'dashboard') {
      lineChart?.resize();
      pieChart?.resize();
    }
    if (page === 'insights') {
      insightsBarChart?.resize();
      insightsDoughnut?.resize();
    }
  }, 100);

  closeSidebar();
}

// ==========================================
// Theme
// ==========================================

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  applyTheme(state.theme);
  localStorage.setItem('zorvyn-theme', state.theme);
  updateChartColors();
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const label = document.getElementById('themeLabel');
  const icon = document.getElementById('themeIcon');
  if (theme === 'dark') {
    label.textContent = 'Light Mode';
    icon.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  } else {
    label.textContent = 'Dark Mode';
    icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

// ==========================================
// Role Switching
// ==========================================

function toggleRoleDropdown() {
  document.getElementById('roleDropdown').classList.toggle('open');
}

function switchRole(role) {
  state.currentRole = role;
  updateRoleUI();
  document.getElementById('roleDropdown').classList.remove('open');
  renderTransactions();
}

function updateRoleUI() {
  const badge = document.getElementById('roleBadge');
  const label = document.getElementById('roleLabel');
  label.textContent = state.currentRole === 'admin' ? 'Admin' : 'Viewer';
  badge.className = 'role-badge' + (state.currentRole === 'viewer' ? ' viewer' : '');

  document.querySelectorAll('.role-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.role === state.currentRole);
  });

  // Toggle admin-only elements
  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = state.currentRole === 'admin' ? '' : 'none';
  });
}

// ==========================================
// Sidebar (Mobile)
// ==========================================

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
}

// ==========================================
// Summary Cards
// ==========================================

function updateSummaryCards() {
  const income = state.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;

  animateValue('totalBalance', balance);
  animateValue('totalIncome', income);
  animateValue('totalExpenses', expenses);
}

function animateValue(elementId, target) {
  const el = document.getElementById(elementId);
  const duration = 800;
  const startTime = performance.now();
  const startVal = 0;

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = startVal + (target - startVal) * eased;
    el.textContent = formatCurrency(current);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

function formatCurrency(value) {
  return '₹' + value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ==========================================
// Transactions Table
// ==========================================

function renderTransactions() {
  const tbody = document.getElementById('transactionsBody');
  const emptyState = document.getElementById('emptyState');
  const search = document.getElementById('searchInput').value.toLowerCase();
  const filter = document.getElementById('filterSelect').value;

  let filtered = state.transactions.filter(t => {
    const matchesSearch = t.category.toLowerCase().includes(search) ||
                          t.date.includes(search) ||
                          t.amount.toString().includes(search);
    const matchesFilter = filter === 'all' || t.type === filter;
    return matchesSearch && matchesFilter;
  });

  // Sort
  if (state.sortColumn) {
    filtered.sort((a, b) => {
      let valA = a[state.sortColumn];
      let valB = b[state.sortColumn];
      if (state.sortColumn === 'date') {
        valA = new Date(valA);
        valB = new Date(valB);
      }
      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';

  const categoryClassMap = {
    'Food': 'food',
    'Transport': 'transport',
    'Salary': 'salary',
    'Entertainment': 'entertainment',
    'Utilities': 'utilities',
    'Shopping': 'shopping',
    'Health': 'health',
    'Freelance': 'freelance',
    'Investment': 'investment',
    'Other': 'other'
  };

  const categoryIcons = {
    'Food': '🍽️',
    'Transport': '🚗',
    'Salary': '💰',
    'Entertainment': '🎬',
    'Utilities': '⚡',
    'Shopping': '🛍️',
    'Health': '🏥',
    'Freelance': '💻',
    'Investment': '📈',
    'Other': '📋'
  };

  tbody.innerHTML = filtered.map(t => {
    const catClass = categoryClassMap[t.category] || 'other';
    const catIcon = categoryIcons[t.category] || '📋';
    const dateFormatted = new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    return `
      <tr>
        <td>${dateFormatted}</td>
        <td><span class="category-badge ${catClass}">${catIcon} ${t.category === 'Food' ? 'Food & Dining' : t.category}</span></td>
        <td><span class="amount-value ${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</span></td>
        <td><span class="type-badge ${t.type}">${t.type}</span></td>
        ${state.currentRole === 'admin' ? `
        <td>
          <div class="action-btns">
            <button class="action-btn" title="Edit" onclick="editTransaction(${t.id})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="action-btn delete" title="Delete" onclick="deleteTransaction(${t.id})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </td>` : ''}
      </tr>
    `;
  }).join('');
}

function filterTransactions() {
  renderTransactions();
}

function sortTable(column) {
  if (state.sortColumn === column) {
    state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    state.sortColumn = column;
    state.sortDirection = 'asc';
  }

  // Update column header visual
  document.querySelectorAll('.data-table th').forEach(th => th.classList.remove('sorted'));
  const headers = document.querySelectorAll('.data-table th');
  const colMap = { date: 0, category: 1, amount: 2, type: 3 };
  if (colMap[column] !== undefined && headers[colMap[column]]) {
    headers[colMap[column]].classList.add('sorted');
    const icon = headers[colMap[column]].querySelector('.sort-icon');
    if (icon) icon.textContent = state.sortDirection === 'asc' ? '↑' : '↓';
  }

  renderTransactions();
}

// ==========================================
// Modal — Add / Edit Transaction
// ==========================================

function openModal(editId = null) {
  const modal = document.getElementById('transactionModal');
  const title = document.getElementById('modalTitle');
  const submitBtn = document.getElementById('modalSubmitBtn');

  if (editId) {
    const tx = state.transactions.find(t => t.id === editId);
    if (!tx) return;
    title.textContent = 'Edit Transaction';
    submitBtn.textContent = 'Save Changes';
    document.getElementById('txDate').value = tx.date;
    document.getElementById('txType').value = tx.type;
    document.getElementById('txCategory').value = tx.category;
    document.getElementById('txAmount').value = tx.amount;
    document.getElementById('txEditId').value = editId;
  } else {
    title.textContent = 'Add Transaction';
    submitBtn.textContent = 'Add Transaction';
    document.getElementById('transactionForm').reset();
    document.getElementById('txDate').valueAsDate = new Date();
    document.getElementById('txEditId').value = '';
  }

  modal.classList.add('open');
}

function closeModal() {
  document.getElementById('transactionModal').classList.remove('open');
}

function saveTransaction(e) {
  e.preventDefault();
  const date = document.getElementById('txDate').value;
  const type = document.getElementById('txType').value;
  const category = document.getElementById('txCategory').value;
  const amount = parseFloat(document.getElementById('txAmount').value);
  const editId = document.getElementById('txEditId').value;

  if (editId) {
    const tx = state.transactions.find(t => t.id === parseInt(editId));
    if (tx) {
      tx.date = date;
      tx.type = type;
      tx.category = category;
      tx.amount = amount;
    }
  } else {
    const newId = Math.max(...state.transactions.map(t => t.id), 0) + 1;
    state.transactions.unshift({ id: newId, date, category, amount, type });
  }

  closeModal();
  saveTransactionsToStorage();
  renderTransactions();
  updateSummaryCards();
  updateCharts();
  updateInsights();
}

function editTransaction(id) {
  openModal(id);
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveTransactionsToStorage();
  renderTransactions();
  updateSummaryCards();
  updateCharts();
  updateInsights();
}

// ==========================================
// Charts
// ==========================================

function getChartColors() {
  const isDark = state.theme === 'dark';
  return {
    gridColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
    tickColor: isDark ? '#71717a' : '#a1a1aa',
    tooltipBg: isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(9, 9, 11, 0.85)',
    tooltipText: '#ffffff',
    incomeLine: '#10b981',
    incomeLineBg: isDark ? 'rgba(16,185,129,0.1)' : 'rgba(16,185,129,0.08)',
    expenseLine: '#ef4444',
    expenseLineBg: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)',
    balanceLine: '#0f766e',
    balanceLineBg: isDark ? 'rgba(15,118,110,0.15)' : 'rgba(15,118,110,0.08)',
  };
}

function initCharts() {
  createLineChart();
  createPieChart();
  createInsightsBarChart();
  createInsightsDoughnut();
}

const chartDataAll = {
  labels: ['Oct 24', 'Nov 24', 'Dec 24', 'Jan 25', 'Feb 25', 'Mar 25', 'Apr 25', 'May 25', 'Jun 25', 'Jul 25', 'Aug 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dec 25', 'Jan 26', 'Feb 26', 'Mar 26'],
  balance: [14200, 15100, 14800, 16000, 15500, 17200, 18200, 19500, 18800, 21000, 20300, 22100, 21600, 23400, 22800, 24100, 23500, 24563],
  income: [4200, 4800, 4100, 5200, 4500, 5600, 4800, 5200, 4600, 5800, 5100, 5900, 5400, 6200, 5800, 6400, 5900, 6300],
  expense: [2800, 3100, 2900, 3200, 3000, 3400, 3200, 3500, 3100, 3600, 3400, 3700, 3200, 3800, 3500, 3900, 3600, 3800]
};

function getChartDataByPeriod(period) {
  let sliceCount = 12;
  if (period === '6m') sliceCount = 6;
  if (period === 'all') sliceCount = chartDataAll.labels.length;
  
  return {
    labels: chartDataAll.labels.slice(-sliceCount),
    balance: chartDataAll.balance.slice(-sliceCount),
    income: chartDataAll.income.slice(-sliceCount),
    expense: chartDataAll.expense.slice(-sliceCount),
  };
}

function createLineChart() {
  const ctx = document.getElementById('lineChart').getContext('2d');
  const colors = getChartColors();

  const data = getChartDataByPeriod('1y');

  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  const baseGradColor = state.theme === 'dark' ? 'rgba(15,118,110,0.5)' : 'rgba(15,118,110,0.3)';
  gradient.addColorStop(0, baseGradColor);
  gradient.addColorStop(1, 'rgba(15,118,110,0)');

  lineChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [
        {
          label: 'Balance',
          data: data.balance,
          borderColor: colors.balanceLine,
          backgroundColor: gradient,
          fill: true,
          tension: 0.4,
          borderWidth: 2.5,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: colors.balanceLine,
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
        },
        {
          label: 'Income',
          data: data.income,
          borderColor: colors.incomeLine,
          backgroundColor: 'transparent',
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: colors.incomeLine,
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
          borderDash: [5, 5],
        },
        {
          label: 'Expenses',
          data: data.expense,
          borderColor: colors.expenseLine,
          backgroundColor: 'transparent',
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: colors.expenseLine,
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
          borderDash: [5, 5],
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12,
            boxHeight: 3,
            usePointStyle: false,
            padding: 20,
            font: { family: 'Inter', size: 12, weight: '500' },
            color: colors.tickColor,
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12, weight: '400' },
          padding: 12,
          cornerRadius: 10,
          displayColors: true,
          boxWidth: 8,
          boxHeight: 8,
          boxPadding: 4,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 11, weight: '500' },
            color: colors.tickColor,
          },
          border: { display: false },
        },
        y: {
          grid: { color: colors.gridColor },
          ticks: {
            font: { family: 'Inter', size: 11, weight: '500' },
            color: colors.tickColor,
            callback: v => '₹' + (v / 1000).toFixed(0) + 'k',
            maxTicksLimit: 6,
          },
          border: { display: false },
        }
      }
    }
  });
}

function createPieChart() {
  const ctx = document.getElementById('pieChart').getContext('2d');
  const colors = getChartColors();

  const expensesByCategory = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(expensesByCategory);
  const data = Object.values(expensesByCategory);
  const backgroundColors = [
    '#f59e0b', '#3b82f6', '#8b5cf6', '#f472b6', '#ef4444', '#10b981', '#06b6d4', '#6366f1', '#ec4899', '#94a3b8'
  ];

  pieChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.map(l => l === 'Food' ? 'Food & Dining' : l),
      datasets: [{
        data: data,
        backgroundColor: backgroundColors.slice(0, labels.length),
        borderWidth: 0,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '85%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            padding: 14,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { family: 'Inter', size: 11.5, weight: '500' },
            color: colors.tickColor,
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12, weight: '400' },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((context.parsed / total) * 100).toFixed(1);
              return ` ${formatCurrency(context.parsed)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function createInsightsBarChart() {
  const ctx = document.getElementById('insightsBarChart').getContext('2d');
  const colors = getChartColors();

  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const data = [3200, 3800, 3500, 3900, 3600, 3800];

  insightsBarChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Expenses',
        data: data,
        backgroundColor: months.map((_, i) => i === months.length - 1
          ? 'rgba(15, 118, 110, 0.9)'
          : 'rgba(15, 118, 110, 0.2)'),
        borderRadius: 8,
        borderSkipped: false,
        barThickness: 36,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12, weight: '400' },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: function(context) {
              return ` Expenses: ${formatCurrency(context.parsed.y)}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 11, weight: '500' },
            color: colors.tickColor,
          },
          border: { display: false },
        },
        y: {
          grid: { color: colors.gridColor, borderDash: [4, 4] },
          ticks: {
            font: { family: 'Inter', size: 11, weight: '500' },
            color: colors.tickColor,
            callback: v => '₹' + (v / 1000).toFixed(1) + 'k',
            maxTicksLimit: 5,
          },
          border: { display: false },
        }
      }
    }
  });
}

function createInsightsDoughnut() {
  const ctx = document.getElementById('insightsDoughnut').getContext('2d');
  const colors = getChartColors();

  const incomeByCategory = {};
  state.transactions.filter(t => t.type === 'income').forEach(t => {
    incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(incomeByCategory);
  const data = Object.values(incomeByCategory);
  const backgroundColors = ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#8b5cf6'];

  insightsDoughnut = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: backgroundColors.slice(0, labels.length),
        borderWidth: 0,
        hoverOffset: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '85%',
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            padding: 14,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { family: 'Inter', size: 11.5, weight: '500' },
            color: colors.tickColor,
          }
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipText,
          bodyColor: colors.tooltipText,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12, weight: '400' },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((context.parsed / total) * 100).toFixed(1);
              return ` ${formatCurrency(context.parsed)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function updateCharts() {
  // Update pie chart data
  if (pieChart) {
    const expensesByCategory = {};
    state.transactions.filter(t => t.type === 'expense').forEach(t => {
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });
    const labels = Object.keys(expensesByCategory);
    const data = Object.values(expensesByCategory);
    const colors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#f472b6', '#ef4444', '#10b981', '#06b6d4', '#6366f1', '#ec4899', '#94a3b8'];

    pieChart.data.labels = labels.map(l => l === 'Food' ? 'Food & Dining' : l);
    pieChart.data.datasets[0].data = data;
    pieChart.data.datasets[0].backgroundColor = colors.slice(0, labels.length);
    pieChart.update('active');
  }

  // Update insights doughnut
  if (insightsDoughnut) {
    const incomeByCategory = {};
    state.transactions.filter(t => t.type === 'income').forEach(t => {
      incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
    });
    const labels = Object.keys(incomeByCategory);
    const data = Object.values(incomeByCategory);
    const colors = ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#8b5cf6'];

    insightsDoughnut.data.labels = labels;
    insightsDoughnut.data.datasets[0].data = data;
    insightsDoughnut.data.datasets[0].backgroundColor = colors.slice(0, labels.length);
    insightsDoughnut.update('active');
  }
}

function updateChartColors() {
  // Destroy and recreate charts to reflect theme
  if (lineChart) { lineChart.destroy(); createLineChart(); }
  if (pieChart) { pieChart.destroy(); createPieChart(); }
  if (insightsBarChart) { insightsBarChart.destroy(); createInsightsBarChart(); }
  if (insightsDoughnut) { insightsDoughnut.destroy(); createInsightsDoughnut(); }
}

function changePeriod(period) {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.toLowerCase() === period.toLowerCase());
  });
  
  if (lineChart) {
    const data = getChartDataByPeriod(period);
    lineChart.data.labels = data.labels;
    lineChart.data.datasets[0].data = data.balance;
    lineChart.data.datasets[1].data = data.income;
    lineChart.data.datasets[2].data = data.expense;
    lineChart.update('active');
  }
}

// ==========================================
// Insights
// ==========================================

function updateInsights() {
  // Highest spending category
  const expensesByCategory = {};
  state.transactions.filter(t => t.type === 'expense').forEach(t => {
    const label = t.category === 'Food' ? 'Food & Dining' : t.category;
    expensesByCategory[label] = (expensesByCategory[label] || 0) + t.amount;
  });

  let highestCat = '';
  let highestAmt = 0;
  for (const [cat, amt] of Object.entries(expensesByCategory)) {
    if (amt > highestAmt) {
      highestCat = cat;
      highestAmt = amt;
    }
  }

  document.getElementById('highestSpendingCategory').textContent = highestCat || 'N/A';
  document.getElementById('highestSpendingAmount').textContent = formatCurrency(highestAmt);

  // Monthly comparison
  const totalExpenses = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lastMonthExpenses = 5920; // simulated previous month
  document.getElementById('currentMonthAmount').textContent = formatCurrency(totalExpenses);
  document.getElementById('lastMonthAmount').textContent = formatCurrency(lastMonthExpenses);

  // Smart Insight
  const changePercent = ((totalExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1);
  const direction = changePercent >= 0 ? 'increased' : 'decreased';
  document.getElementById('smartInsightTitle').textContent =
    `Spending ${changePercent >= 0 ? 'Up' : 'Down'} ${Math.abs(changePercent)}%`;
  document.getElementById('smartInsightDetail').innerHTML =
    `Your spending ${direction} by <strong>${Math.abs(changePercent)}%</strong> compared to last month. ${
      changePercent >= 0
        ? `Consider reviewing your <strong>${highestCat}</strong> expenses to optimize your budget.`
        : `Great job reducing your expenses! Keep up the good work.`
    }`;

  animateComparisonBars();
}

function animateComparisonBars() {
  const totalExpenses = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lastMonthExpenses = 5920;
  const maxVal = Math.max(totalExpenses, lastMonthExpenses);

  setTimeout(() => {
    document.getElementById('currentMonthBar').style.width = (totalExpenses / maxVal * 100) + '%';
    document.getElementById('lastMonthBar').style.width = (lastMonthExpenses / maxVal * 100) + '%';
  }, 300);
}

// ==========================================
// Settings
// ==========================================

function clearAllData() {
  if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
    localStorage.removeItem('zorvyn-transactions');
    state.transactions = [...defaultTransactions];
    renderTransactions();
    updateSummaryCards();
    updateCharts();
    updateInsights();
    alert('All data has been cleared and reset to default.');
  }
}

// ==========================================
// Exports
// ==========================================

function exportToCSV() {
  const headers = ['Date', 'Category', 'Type', 'Amount (INR)'];
  const rows = state.transactions.map(t => [
    t.date, 
    t.category, 
    t.type, 
    t.amount
  ]);
  
  let csvContent = "data:text/csv;charset=utf-8," 
    + headers.join(",") + "\\n"
    + rows.map(e => e.join(",")).join("\\n");
    
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "zorvyn_transactions.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
