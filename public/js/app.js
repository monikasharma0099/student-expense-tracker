const API_URL = '';
let expenses = [];
let summary = {};

// Auth check
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
  window.location.href = '/login.html';
} else {
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('userName').textContent = `Hello, ${user.name || 'Student'}`;
  document.getElementById('date').valueAsDate = new Date();
  init();
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}

async function api(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    }
  });
  return res.json();
}

async function init() {
  await loadSummary();
  await loadExpenses();
}

async function loadSummary() {
  const data = await api('/api/expenses/summary');
  if (data.success) {
    summary = data.summary;
    document.getElementById('monthlyTotal').textContent = formatCurrency(summary.monthlyTotal);
    document.getElementById('allTimeTotal').textContent = formatCurrency(summary.allTimeTotal);
    document.getElementById('totalCount').textContent = summary.totalCount;
    renderCategoryBreakdown(summary.categoryBreakdown);
  }
}

async function loadExpenses() {
  const data = await api('/api/expenses');
  if (data.success) {
    expenses = data.expenses;
    renderExpenses();
  }
}

function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateString) {
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getCategoryClass(cat) {
  const map = {
    'Food': 'category-food',
    'Transport': 'category-transport',
    'Education': 'category-education',
    'Entertainment': 'category-entertainment',
    'Shopping': 'category-shopping',
    'Bills': 'category-bills',
    'Health': 'category-health',
    'Other': 'category-other'
  };
  return map[cat] || 'category-other';
}

function renderExpenses() {
  const list = document.getElementById('expenseList');
  if (expenses.length === 0) {
    list.innerHTML = `<div class="empty-state"><p>No expenses yet. Add your first expense!</p></div>`;
    return;
  }

  list.innerHTML = expenses.map(exp => `
    <div class="expense-item" data-id="${exp._id}">
      <div class="expense-info">
        <h4>${escapeHtml(exp.title)}</h4>
        <div class="meta">
          <span class="category-badge ${getCategoryClass(exp.category)}">${exp.category}</span>
          <span>${formatDate(exp.date)}</span>
        </div>
      </div>
      <div style="display:flex;align-items:center">
        <span class="expense-amount">${formatCurrency(exp.amount)}</span>
        <button class="btn btn-danger" onclick="deleteExpense('${exp._id}')">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderCategoryBreakdown(breakdown) {
  const container = document.getElementById('categoryBreakdown');
  if (!breakdown || breakdown.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>Add expenses to see category breakdown</p></div>`;
    return;
  }

  const maxTotal = Math.max(...breakdown.map(b => b.total));
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];

  container.innerHTML = breakdown.map((cat, i) => {
    const pct = (cat.total / maxTotal) * 100;
    return `
      <div class="category-bar">
        <div class="label">${cat._id}</div>
        <div class="bar-container">
          <div class="bar-fill" style="width:${pct}%;background:${colors[i % colors.length]}"></div>
        </div>
        <div class="bar-value">${formatCurrency(cat.total)}</div>
      </div>
    `;
  }).join('');
}

async function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;

  const data = await api(`/api/expenses/${id}`, { method: 'DELETE' });
  if (data.success) {
    // Instant DOM update
    expenses = expenses.filter(e => e._id !== id);
    renderExpenses();
    await loadSummary();
    showToast('Expense deleted');
  } else {
    showToast(data.message || 'Delete failed', 'error');
  }
}

// Add expense
const expenseForm = document.getElementById('expenseForm');
expenseForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('addBtn');
  btn.disabled = true;
  btn.textContent = 'Adding...';

  const payload = {
    title: document.getElementById('title').value.trim(),
    amount: document.getElementById('amount').value,
    category: document.getElementById('category').value,
    date: document.getElementById('date').value
  };

  const data = await api('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (data.success) {
    // Instant DOM update
    expenses.unshift(data.expense);
    renderExpenses();
    await loadSummary();
    expenseForm.reset();
    document.getElementById('date').valueAsDate = new Date();
    showToast('Expense added successfully');
  } else {
    showToast(data.message || 'Failed to add expense', 'error');
  }

  btn.disabled = false;
  btn.textContent = 'Add Expense';
});

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
