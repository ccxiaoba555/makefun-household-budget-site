// Page renderers for The Monthly Hearth.
// Each function returns an HTML string for one hash route. The router in
// app.js drops it into #view and wires the controls. All numbers come
// from the store, so edits on any page show up everywhere at once.

import { CATEGORIES, MONTHS } from './data.js';
import { store, money, moneyShort, categoryName, categoryColor, prettyDate } from './store.js';
import { trendChart, donutChart, barsChart, savingsRateChart } from './charts.js';

export const txFilters = { category: 'all', month: 'all', search: '' };

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function monthOptions(selected) {
  return MONTHS.map((m) =>
    '<option value="' + m.value + '"' + (m.value === selected ? ' selected' : '') + '>' + esc(m.label) + '</option>'
  ).join('');
}

function categoryOptions(selected) {
  return '<option value="all">All categories</option>' +
    CATEGORIES.map((c) =>
      '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>'
    ).join('') +
    '<option value="income"' + ('income' === selected ? ' selected' : '') + '>Income</option>';
}

function txRow(t, withActions) {
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'amt-income' : 'amt-expense';
  const actions = withActions
    ? '<td class="row-actions"><button class="btn btn-small" data-action="edit-tx" data-id="' + t.id + '">Edit</button> ' +
      '<button class="btn btn-small btn-danger" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>'
    : '';
  return '<tr><td>' + esc(prettyDate(t.date)) + '</td><td>' + esc(t.description) + '</td>' +
    '<td><span class="cat-chip" style="--chip:' + categoryColor(t.category) + '">' + esc(categoryName(t.category)) + '</span></td>' +
    '<td class="' + cls + '">' + sign + money(t.amount) + '</td>' + actions + '</tr>';
}

// ---------------- Dashboard ----------------

export function renderDashboard(month) {
  const s = store.monthSummary(month);
  const label = MONTHS.find((m) => m.value === month).label;
  const series = store.sixMonthSeries();
  const spentNoSavings = s.spent - s.saved;
  const slices = CATEGORIES.filter((c) => c.id !== 'savings').map((c) => ({
    name: c.name,
    value: store.categorySpent(month, c.id),
    color: c.color,
  })).filter((x) => x.value > 0);
  const over = CATEGORIES.filter((c) => store.categorySpent(month, c.id) > store.budgetFor(c.id));
  const recent = store.transactionsForMonth(month).slice(0, 8);
  const rate = store.savingsRate(month);
  const alerts = [];
  if (over.length) {
    alerts.push('<li class="alert alert-warn"><strong>Over budget:</strong> ' +
      over.map((c) => esc(c.name) + ' is ' + money(store.categorySpent(month, c.id) - store.budgetFor(c.id)) + ' over its ' + money(store.budgetFor(c.id)) + ' plan').join('; ') + '.</li>');
  } else {
    alerts.push('<li class="alert alert-ok"><strong>On track:</strong> every category is within its budget this month.</li>');
  }
  if (rate >= 20) {
    alerts.push('<li class="alert alert-ok"><strong>Savings on track:</strong> ' + rate.toFixed(1) + '% of take-home pay went to savings — above the 20% target.</li>');
  }
  if (s.remaining < 500) {
    alerts.push('<li class="alert alert-warn"><strong>Thin cushion:</strong> only ' + money(s.remaining) + ' is left unspent this month.</li>');
  } else {
    alerts.push('<li class="alert alert-ok"><strong>Cushion:</strong> ' + money(s.remaining) + ' is still unspent this month — a good buffer for surprises.</li>');
  }
  const legend = slices.map((x) =>
    '<li><span class="dot" style="background:' + x.color + '"></span>' + esc(x.name) +
    '<strong>' + money(x.value) + '</strong></li>'
  ).join('');
  return '' +
    '<section class="page-head"><div><h1>Good evening, Alvarez household</h1>' +
    '<p class="lede">Here is where ' + esc(label) + ' stands — what came in, what went out, and what is left.</p></div>' +
    '<label class="month-picker">Month <select id="month-select" data-action="change-month">' + monthOptions(month) + '</select></label></section>' +
    '<section class="cards">' +
    '<div class="card stat"><span class="stat-label">Income</span><strong>' + money(s.income) + '</strong><span class="stat-sub">Take-home pay, ' + esc(label) + '</span></div>' +
    '<div class="card stat"><span class="stat-label">Spending</span><strong>' + money(spentNoSavings) + '</strong><span class="stat-sub">Excluding the ' + money(s.saved) + ' moved to savings</span></div>' +
    '<div class="card stat"><span class="stat-label">Saved</span><strong>' + money(s.saved) + '</strong><span class="stat-sub">' + rate.toFixed(1) + '% of take-home pay</span></div>' +
    '<div class="card stat stat-accent"><span class="stat-label">Remaining to spend</span><strong>' + money(s.remaining) + '</strong><span class="stat-sub">Income minus everything spent</span></div>' +
    '</section>' +
    '<section class="grid-2">' +
    '<div class="card"><h2>Income vs spending — last 6 months</h2>' + trendChart(series) +
    '<p class="legend-line"><span class="dot" style="background:#1f4d3a"></span>Income <span class="dot" style="background:#c96f3f"></span>Spending</p></div>' +
    '<div class="card"><h2>Where ' + esc(label) + ' went</h2><div class="donut-wrap">' + donutChart(slices) +
    '<ul class="donut-legend">' + legend + '</ul></div></div>' +
    '</section>' +
    '<section class="grid-2">' +
    '<div class="card"><h2>Budget alerts</h2><ul class="alerts">' + alerts.join('') + '</ul>' +
    '<p class="hint">Fix a category on the <a href="#/budgets">Budgets</a> page, or review the spending on the <a href="#/transactions">Transactions</a> page.</p></div>' +
    '<div class="card"><h2>Recent transactions</h2><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead><tbody>' +
    recent.map((t) => txRow(t, false)).join('') + '</tbody></table>' +
    '<p class="hint"><a href="#/transactions">See all transactions →</a></p></div>' +
    '</section>';
}

// ---------------- Budgets ----------------

export function renderBudgets(month) {
  const label = MONTHS.find((m) => m.value === month).label;
  const totalPlanned = store.totalBudget();
  const rows = CATEGORIES.map((c) => {
    const spent = store.categorySpent(month, c.id);
    const planned = store.budgetFor(c.id);
    const pctShown = planned > 0 ? Math.round((spent / planned) * 100) : 0;
    const pct = Math.min(100, pctShown);
    const diff = planned - spent;
    const barCls = spent > planned ? 'bar-over' : pctShown > 85 ? 'bar-warn' : 'bar-ok';
    const diffText = diff >= 0 ? money(diff) + ' under' : money(-diff) + ' over';
    return '<article class="budget-row card"><div class="budget-top"><h3>' + esc(c.name) + '</h3>' +
      '<span class="budget-nums">' + money(spent) + ' of ' + money(planned) + ' <em>(' + pctShown + '%)</em></span></div>' +
      '<div class="progress"><div class="progress-fill ' + barCls + '" style="width:' + pct + '%"></div></div>' +
      '<div class="budget-bottom"><span class="' + (diff >= 0 ? 'under' : 'over') + '">' + diffText + ' plan</span>' +
      '<label>Monthly budget $<input type="number" min="0" step="1" value="' + planned + '" data-budget-input="' + c.id + '" aria-label="' + esc(c.name) + ' budget"></label>' +
      '<button class="btn btn-small" data-action="save-budget" data-id="' + c.id + '">Save</button></div></article>';
  }).join('');
  return '' +
    '<section class="page-head"><div><h1>Monthly budgets</h1>' +
    '<p class="lede">A plan for every dollar of the ' + money(6850) + ' take-home pay. Change any amount and press Save — it sticks.</p></div>' +
    '<label class="month-picker">Month <select id="month-select" data-action="change-month">' + monthOptions(month) + '</select></label></section>' +
    '<p class="totals-line">Total planned: <strong>' + money(totalPlanned) + '</strong> of ' + money(6850) + ' take-home pay — ' +
    money(6850 - totalPlanned) + ' left unassigned as a buffer.</p>' +
    '<section class="budget-list">' + rows + '</section>';
}

// ---------------- Transactions ----------------

export function renderTransactions() {
  const all = store.state.transactions;
  const filtered = all.filter((t) => {
    if (txFilters.month !== 'all' && !t.date.startsWith(txFilters.month)) return false;
    if (txFilters.category !== 'all' && t.category !== txFilters.category) return false;
    if (txFilters.search) {
      const q = txFilters.search.toLowerCase();
      if (!t.description.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
  const spent = filtered.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = filtered.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const rows = filtered.length
    ? filtered.map((t) => txRow(t, true)).join('')
    : '<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>';
  return '' +
    '<section class="page-head"><div><h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out. Add a new one, or edit and delete straight from the list.</p></div></section>' +
    '<section class="card form-card"><h2>Add a transaction</h2>' +
    '<form id="tx-form"><input type="hidden" id="tx-edit-id" value="">' +
    '<label>Date <input type="date" id="tx-date" value="2026-11-26" required></label>' +
    '<label>Description <input type="text" id="tx-desc" placeholder="e.g. Corner Market — groceries" required></label>' +
    '<label>Category <select id="tx-cat">' + CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label>Amount ($) <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Type <select id="tx-kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
    '<button class="btn btn-primary" type="submit" id="tx-submit">Add transaction</button> ' +
    '<button class="btn" type="button" id="tx-cancel" hidden>Cancel edit</button></form>' +
    '<p class="form-note" id="tx-form-note">New entries appear in the list below and update the dashboard, budgets and reports at once.</p></section>' +
    '<section class="card filters"><label>Category <select id="filter-cat" data-action="filter-cat">' + categoryOptions(txFilters.category) + '</select></label>' +
    '<label>Month <select id="filter-month" data-action="filter-month"><option value="all">All months</option>' + MONTHS.map((m) =>
      '<option value="' + m.value + '"' + (m.value === txFilters.month ? ' selected' : '') + '>' + esc(m.label) + '</option>').join('') + '</select></label>' +
    '<label>Search <input type="search" id="filter-search" data-action="filter-search" placeholder="Search descriptions…" value="' + esc(txFilters.search) + '"></label>' +
    '<span class="filter-count">' + filtered.length + ' shown · ' + money(income) + ' in · ' + money(spent) + ' out</span></section>' +
    '<section class="card"><table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Actions</th></tr></thead><tbody>' +
    rows + '</tbody></table></section>';
}

// ---------------- Reports ----------------

export function renderReports() {
  const series = store.sixMonthSeries();
  const nov = store.monthSummary('2026-11');
  const oct = store.monthSummary('2026-10');
  const change = (a, b) => (b > 0 ? ((a - b) / b) * 100 : 0);
  const diningChange = change(store.categorySpent('2026-11', 'dining'), store.categorySpent('2026-10', 'dining'));
  const groceryChange = change(store.categorySpent('2026-11', 'groceries'), store.categorySpent('2026-10', 'groceries'));
  const spendChange = change(nov.spent, oct.spent);
  const topCats = CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c) => ({ name: c.name, color: c.color, value: store.categorySpent('2026-11', c.id) }))
    .sort((a, b) => b.value - a.value).slice(0, 5);
  const biggest = store.state.transactions.filter((t) => t.kind === 'expense' && t.category !== 'savings' && t.category !== 'housing')
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  const topList = topCats.map((c, i) =>
    '<li><span class="rank">' + (i + 1) + '</span><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) +
    '<strong>' + money(c.value) + '</strong></li>').join('');
  const bigList = biggest.map((t) =>
    '<li><span>' + esc(prettyDate(t.date)) + ' — ' + esc(t.description) + '</span><strong>' + money(t.amount) + '</strong></li>').join('');
  const insights = [
    '<li><strong>Dining out ' + (diningChange >= 0 ? 'up' : 'down') + ' ' + Math.abs(diningChange).toFixed(0) + '% vs October.</strong> ' +
      (diningChange < 0 ? 'Fewer restaurant meals this month kept ' + money(Math.abs(store.categorySpent('2026-11', 'dining') - store.categorySpent('2026-10', 'dining'))) + ' in the household pocket.' : 'Worth a look before it creeps back up.') + '</li>',
    '<li><strong>Groceries ' + (groceryChange >= 0 ? 'up' : 'down') + ' ' + Math.abs(groceryChange).toFixed(0) + '% vs October</strong> — the Thanksgiving shop (' + money(186.40) + ') is the main driver, and the category is ' +
      money(store.categorySpent('2026-11', 'groceries') - store.budgetFor('groceries')) + ' over its ' + money(store.budgetFor('groceries')) + ' budget.</li>',
    '<li><strong>Total spending ' + (spendChange >= 0 ? 'rose' : 'fell') + ' ' + Math.abs(spendChange).toFixed(0) + '% vs October</strong> (' + money(oct.spent) + ' → ' + money(nov.spent) + '). ' +
      'Housing is the fixed anchor at ' + money(1850) + '; the swing comes from groceries and the one-off concert tickets.</li>',
    '<li><strong>Savings rate held at ' + store.savingsRate('2026-11').toFixed(1) + '%</strong> — the ' + money(1500) + ' automatic transfer went out on the 1st, before spending could touch it. Paying savings first is what keeps the rate steady.</li>',
  ];
  return '' +
    '<section class="page-head"><div><h1>Reports</h1>' +
    '<p class="lede">Six months at a glance — where the money goes, what changed, and what to do about it.</p></div></section>' +
    '<section class="grid-2">' +
    '<div class="card"><h2>Income vs spending — 6 months</h2>' + barsChart(series) +
    '<p class="legend-line"><span class="dot" style="background:#1f4d3a"></span>Income <span class="dot" style="background:#c96f3f"></span>Spending</p></div>' +
    '<div class="card"><h2>Savings rate — 6 months</h2>' + savingsRateChart(series) +
    '<p class="hint">Share of take-home pay moved to savings each month. The household target is 20%.</p></div>' +
    '</section>' +
    '<section class="grid-2">' +
    '<div class="card"><h2>Top spending categories — November</h2><ol class="ranked">' + topList + '</ol></div>' +
    '<div class="card"><h2>Biggest single expenses</h2><ol class="ranked plain">' + bigList + '</ol>' +
    '<p class="hint">Rent and the savings transfer are excluded — they are planned, not surprises.</p></div>' +
    '</section>' +
    '<section class="card"><h2>What the numbers say</h2><ul class="insights">' + insights.join('') + '</ul></section>';
}

// ---------------- Goals ----------------

export function renderGoals() {
  const cards = store.state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const left = g.target - g.saved;
    return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2><p class="goal-note">' + esc(g.note) + '</p>' +
      '<p class="goal-nums"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' <em>(' + pct + '%)</em></p>' +
      '<div class="progress"><div class="progress-fill bar-ok" style="width:' + pct + '%"></div></div>' +
      '<p class="goal-left">' + (left > 0 ? money(left) + ' to go' : 'Goal reached — nicely done!') + '</p>' +
      '<div class="contribute"><label>Add $<input type="number" min="1" step="1" value="100" data-contrib-input="' + g.id + '" aria-label="Contribution to ' + esc(g.name) + '"></label>' +
      '<button class="btn btn-primary btn-small" data-action="contribute" data-id="' + g.id + '">Add contribution</button></div></article>';
  }).join('');
  const totalSaved = store.state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.state.goals.reduce((s, g) => s + g.target, 0);
  return '' +
    '<section class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="lede">Three things the household is saving toward — ' + money(totalSaved) + ' saved of ' + money(totalTarget) + ' in total.</p></div></section>' +
    '<section class="goals-grid">' + cards + '</section>' +
    '<section class="card"><h2>How goals get funded</h2>' +
    '<p>The ' + money(1500) + ' automatic transfer on the 1st of each month goes to the emergency fund first. ' +
    'Anything left over at month end is split between the vacation and the new car. Contributions added here move the bars right away and are remembered on this device.</p></section>';
}
