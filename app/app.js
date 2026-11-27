// Router and wiring for The Monthly Hearth.
// Hash routes: #/ dashboard, #/budgets, #/transactions, #/reports, #/goals.
// Rendering is delegated to views.js; this file owns the route, the
// current month, and every control's behaviour.

import { store, money, categoryName, categoryColor, prettyDate } from './store.js';
import { renderDashboard, renderBudgets, renderTransactions, renderReports, renderGoals, txFilters } from './views.js';

const viewEl = document.getElementById('view');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
let currentMonth = '2026-11';

const ROUTES = {
  '/': (m) => renderDashboard(m),
  '/budgets': (m) => renderBudgets(m),
  '/transactions': () => renderTransactions(),
  '/reports': () => renderReports(),
  '/goals': () => renderGoals(),
};

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  const render = ROUTES[path] || ROUTES['/'];
  viewEl.innerHTML = render(currentMonth);
  navLinks.forEach((a) => {
    const active = a.getAttribute('href') === '#' + (ROUTES[path] ? path : '/');
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

// --- transaction form: add or save an edit ---
function submitTxForm(event) {
  event.preventDefault();
  const id = document.getElementById('tx-edit-id').value;
  const tx = {
    date: document.getElementById('tx-date').value,
    description: document.getElementById('tx-desc').value.trim(),
    category: document.getElementById('tx-cat').value,
    amount: Math.round(parseFloat(document.getElementById('tx-amount').value) * 100) / 100,
    kind: document.getElementById('tx-kind').value,
  };
  if (!tx.date || !tx.description || !(tx.amount > 0)) return;
  if (tx.kind === 'income') tx.category = 'income';
  if (id) {
    store.updateTransaction(id, tx);
    document.getElementById('tx-form-note').textContent = 'Saved — the transaction was updated everywhere.';
  } else {
    store.addTransaction(tx);
    document.getElementById('tx-form-note').textContent = 'Added ' + money(tx.amount) + ' — ' + tx.description + '.';
  }
  rerender();
}

function startEdit(id) {
  const tx = store.state.transactions.find((t) => t.id === id);
  if (!tx) return;
  document.getElementById('tx-edit-id').value = tx.id;
  document.getElementById('tx-date').value = tx.date;
  document.getElementById('tx-desc').value = tx.description;
  document.getElementById('tx-cat').value = tx.category === 'income' ? 'groceries' : tx.category;
  document.getElementById('tx-amount').value = tx.amount.toFixed(2);
  document.getElementById('tx-kind').value = tx.kind;
  document.getElementById('tx-submit').textContent = 'Save changes';
  document.getElementById('tx-cancel').hidden = false;
  document.getElementById('tx-form-note').textContent = 'Editing “' + tx.description + '” — change anything and press Save changes.';
  document.getElementById('tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('tx-desc').focus();
}

// --- delegated clicks and changes across all pages ---
document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');
  const id = target.getAttribute('data-id');
  if (action === 'save-budget') {
    const input = document.querySelector('[data-budget-input="' + id + '"]');
    const value = parseFloat(input.value);
    if (!Number.isNaN(value) && value >= 0) {
      store.setBudget(id, value);
      rerender();
    }
  } else if (action === 'edit-tx') {
    startEdit(id);
  } else if (action === 'delete-tx') {
    const tx = store.state.transactions.find((t) => t.id === id);
    if (tx && window.confirm('Delete “' + tx.description + '” (' + money(tx.amount) + ')?')) {
      store.deleteTransaction(id);
      rerender();
    }
  } else if (action === 'contribute') {
    const input = document.querySelector('[data-contrib-input="' + id + '"]');
    const value = parseFloat(input.value);
    if (!Number.isNaN(value) && value > 0) {
      store.addContribution(id, value);
      rerender();
    }
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset all demo data? Your edits, budgets and contributions will be replaced with the original sample figures.')) {
      store.reset();
      rerender();
    }
  }
});

document.addEventListener('change', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');
  if (action === 'change-month') {
    currentMonth = target.value;
    rerender();
  } else if (action === 'filter-cat') {
    txFilters.category = target.value;
    rerender();
  } else if (action === 'filter-month') {
    txFilters.month = target.value;
    rerender();
  }
});

document.addEventListener('input', (event) => {
  const target = event.target.closest('[data-action="filter-search"]');
  if (!target) return;
  txFilters.search = target.value;
  // Re-render only the table body and count to keep the cursor in the box.
  const rows = store.state.transactions.filter((t) => {
    if (txFilters.month !== 'all' && !t.date.startsWith(txFilters.month)) return false;
    if (txFilters.category !== 'all' && t.category !== txFilters.category) return false;
    return t.description.toLowerCase().includes(txFilters.search.toLowerCase());
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
  const tbody = document.querySelector('.tx-table tbody');
  if (!tbody) return;
  tbody.innerHTML = rows.length
    ? rows.map((t) => {
        const sign = t.kind === 'income' ? '+' : '−';
        const cls = t.kind === 'income' ? 'amt-income' : 'amt-expense';
        return '<tr><td>' + prettyDate(t.date) + '</td><td>' + t.description.replace(/&/g, '&amp;').replace(/</g, '&lt;') +
          '</td><td><span class="cat-chip" style="--chip:' + categoryColor(t.category) + '">' + categoryName(t.category) + '</span></td><td class="' + cls + '">' + sign + money(t.amount) + '</td>' +
          '<td class="row-actions"><button class="btn btn-small" data-action="edit-tx" data-id="' + t.id + '">Edit</button> ' +
          '<button class="btn btn-small btn-danger" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td></tr>';
      }).join('')
    : '<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>';
  const count = document.querySelector('.filter-count');
  if (count) count.textContent = rows.length + ' shown';
});

// The transaction form is re-created on every render, so wire it by
// delegation on submit instead of once at load.
document.addEventListener('submit', (event) => {
  if (event.target.id === 'tx-form') submitTxForm(event);
});

document.addEventListener('click', (event) => {
  if (event.target.id === 'tx-cancel') rerender();
});

document.getElementById('reset-demo').addEventListener('click', (event) => {
  event.preventDefault();
  if (window.confirm('Reset all demo data? Your edits, budgets and contributions will be replaced with the original sample figures.')) {
    store.reset();
    rerender();
  }
});

window.addEventListener('hashchange', route);
route();
