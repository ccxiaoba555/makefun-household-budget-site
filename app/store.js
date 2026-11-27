// State + persistence for The Monthly Hearth.
// The store owns the household's data, saves every edit to localStorage,
// and answers the summary questions the pages ask (month totals, category
// spending, savings rate). Nothing here touches the DOM.

import { CATEGORIES, PAST_MONTHS, seedState } from './data.js';

const STORAGE_KEY = 'monthly-hearth-v1';

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return null;
    return parsed;
  } catch (_err) {
    return null;
  }
}

export const store = {
  state: loadStored() || seedState(),

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_err) {
      // Private browsing or a full quota: the page still works in memory.
    }
  },

  reset() {
    this.state = seedState();
    this.save();
  },

  // --- budgets ---
  budgetFor(categoryId) {
    return this.state.budgets[categoryId] ?? 0;
  },

  setBudget(categoryId, amount) {
    this.state.budgets[categoryId] = Math.max(0, Math.round(amount * 100) / 100);
    this.save();
  },

  totalBudget() {
    return CATEGORIES.reduce((sum, c) => sum + this.budgetFor(c.id), 0);
  },

  // --- transactions ---
  addTransaction(tx) {
    const id = 'tx-' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    this.state.transactions.push({ id, ...tx });
    this.save();
    return id;
  },

  updateTransaction(id, patch) {
    const tx = this.state.transactions.find((t) => t.id === id);
    if (!tx) return false;
    Object.assign(tx, patch);
    this.save();
    return true;
  },

  deleteTransaction(id) {
    const before = this.state.transactions.length;
    this.state.transactions = this.state.transactions.filter((t) => t.id !== id);
    if (this.state.transactions.length !== before) this.save();
  },

  transactionsForMonth(month) {
    return this.state.transactions
      .filter((t) => t.date.startsWith(month))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  },

  // --- goals ---
  addContribution(goalId, amount) {
    const goal = this.state.goals.find((g) => g.id === goalId);
    if (!goal) return false;
    goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
    this.save();
    return true;
  },

  // --- summaries ---
  monthSummary(month) {
    const rows = this.state.transactions.filter((t) => t.date.startsWith(month));
    let income = 0;
    let spent = 0;
    let saved = 0;
    for (const t of rows) {
      if (t.kind === 'income') income += t.amount;
      else {
        spent += t.amount;
        if (t.category === 'savings') saved += t.amount;
      }
    }
    return { income, spent, saved, remaining: income - spent };
  },

  categorySpent(month, categoryId) {
    return this.state.transactions
      .filter((t) => t.date.startsWith(month) && t.kind === 'expense' && t.category === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
  },

  // Six-month series for the charts: the four stored summary months plus
  // October and November computed live from the ledger.
  sixMonthSeries() {
    const live = ['2026-10', '2026-11'].map((month) => {
      const s = this.monthSummary(month);
      return {
        month,
        label: month === '2026-10' ? 'Oct 2026' : 'Nov 2026',
        income: s.income,
        spent: s.spent,
        saved: s.saved,
      };
    });
    return [...PAST_MONTHS, ...live];
  },

  savingsRate(month) {
    const s = this.monthSummary(month);
    return s.income > 0 ? (s.saved / s.income) * 100 : 0;
  },
};

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function categoryName(id) {
  if (id === 'income') return 'Income';
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.name : id;
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : '#6b7c8d';
}

export function prettyDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] + ' ' + d + ', ' + y;
}
