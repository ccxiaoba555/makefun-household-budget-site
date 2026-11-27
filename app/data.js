// Seed data for The Monthly Hearth — a fictional household's budget.
// Every figure below is invented sample data for the demo. Months run
// June to November 2026; the detailed ledger covers October and November.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: 'Maya & Daniel Alvarez, and kids Leo (9) and Sofia (7)',
  monthlyTakeHome: 6850,
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1f4d3a', budget: 1850 },
  { id: 'groceries', name: 'Groceries', color: '#c96f3f', budget: 720 },
  { id: 'utilities', name: 'Utilities', color: '#4a7a96', budget: 310 },
  { id: 'transport', name: 'Transport', color: '#8a6d3b', budget: 420 },
  { id: 'dining', name: 'Dining Out', color: '#b4452f', budget: 380 },
  { id: 'entertainment', name: 'Entertainment', color: '#7a5c9e', budget: 220 },
  { id: 'health', name: 'Health', color: '#3e8e6e', budget: 280 },
  { id: 'kids', name: 'Kids & School', color: '#d9a441', budget: 450 },
  { id: 'subscriptions', name: 'Subscriptions', color: '#6b7c8d', budget: 95 },
  { id: 'savings', name: 'Savings', color: '#2e6f4e', budget: 1500 },
];

// Monthly totals for June–September 2026 (summary only; the detailed
// ledger below covers October and November, and those two months are
// computed from the ledger so the charts and the ledger always agree).
export const PAST_MONTHS = [
  { month: '2026-06', label: 'Jun 2026', income: 6850, spent: 5280, saved: 1500 },
  { month: '2026-07', label: 'Jul 2026', income: 6850, spent: 5610, saved: 1500 },
  { month: '2026-08', label: 'Aug 2026', income: 6850, spent: 5445, saved: 1500 },
  { month: '2026-09', label: 'Sep 2026', income: 6850, spent: 5890, saved: 1500 },
];

// Compact ledger rows: [date, description, categoryId, amount, kind]
// kind is 'expense' or 'income'. Amounts are US dollars.
const ROWS = [
  // ---- October 2026 ----
  ['2026-10-01', 'Salary — Northwind Logistics', 'income', 3425.00, 'income'],
  ['2026-10-01', 'Rent — Maple Court Apartments', 'housing', 1850.00, 'expense'],
  ['2026-10-01', 'Transfer to emergency savings', 'savings', 1500.00, 'expense'],
  ['2026-10-02', 'Corner Market — weekly groceries', 'groceries', 148.20, 'expense'],
  ['2026-10-03', 'City Power & Light — electric bill', 'utilities', 132.40, 'expense'],
  ['2026-10-04', 'Fuel — Route 9 Gas', 'transport', 46.80, 'expense'],
  ['2026-10-05', 'Riverside Cafe — family brunch', 'dining', 38.60, 'expense'],
  ['2026-10-06', 'Pharmacy — HealthMart', 'health', 42.15, 'expense'],
  ['2026-10-07', 'Metro bus pass — Daniel', 'transport', 68.00, 'expense'],
  ['2026-10-08', 'Movie night — Starlight Cinema', 'entertainment', 34.00, 'expense'],
  ['2026-10-09', 'Corner Market — weekly groceries', 'groceries', 121.75, 'expense'],
  ['2026-10-10', 'School supplies — Paper & Pine', 'kids', 86.40, 'expense'],
  ['2026-10-11', 'City Water — water bill', 'utilities', 54.20, 'expense'],
  ['2026-10-12', 'Pizza night — Oven & Slice', 'dining', 32.90, 'expense'],
  ['2026-10-13', 'BrightNet — internet', 'utilities', 79.99, 'expense'],
  ['2026-10-14', 'Fuel — Route 9 Gas', 'transport', 44.10, 'expense'],
  ['2026-10-15', 'Salary — Northwind Logistics', 'income', 3425.00, 'income'],
  ['2026-10-15', 'Corner Market — weekly groceries', 'groceries', 164.30, 'expense'],
  ['2026-10-16', 'Dentist copay — Bright Smile Dental', 'health', 85.00, 'expense'],
  ['2026-10-17', 'StreamBox — streaming', 'subscriptions', 15.99, 'expense'],
  ['2026-10-18', "Kids' soccer fees — fall season", 'kids', 120.00, 'expense'],
  ['2026-10-19', 'Farmers market — produce', 'groceries', 58.40, 'expense'],
  ['2026-10-20', 'Car insurance — SafeDrive', 'transport', 112.50, 'expense'],
  ['2026-10-21', 'Takeout — Golden Wok', 'dining', 41.75, 'expense'],
  ['2026-10-22', 'TuneWave — music subscription', 'subscriptions', 10.99, 'expense'],
  ['2026-10-23', 'Corner Market — weekly groceries', 'groceries', 139.60, 'expense'],
  ['2026-10-24', 'Bowling night — family', 'entertainment', 52.00, 'expense'],
  ['2026-10-25', 'Gym membership — IronWorks', 'health', 39.00, 'expense'],
  ['2026-10-26', 'Fuel — Route 9 Gas', 'transport', 48.25, 'expense'],
  ['2026-10-27', 'Book club books — Leo & Sofia', 'entertainment', 27.80, 'expense'],
  ['2026-10-28', 'School lunch fees — November', 'kids', 64.00, 'expense'],
  ['2026-10-29', 'Corner Market — weekly groceries', 'groceries', 112.45, 'expense'],
  ['2026-10-30', 'Date night — Bistro Marlow', 'dining', 74.20, 'expense'],
  ['2026-10-31', 'Halloween costumes — Leo & Sofia', 'kids', 58.90, 'expense'],
  // ---- November 2026 ----
  ['2026-11-01', 'Salary — Northwind Logistics', 'income', 3425.00, 'income'],
  ['2026-11-01', 'Rent — Maple Court Apartments', 'housing', 1850.00, 'expense'],
  ['2026-11-01', 'Transfer to emergency savings', 'savings', 1500.00, 'expense'],
  ['2026-11-02', 'Corner Market — weekly groceries', 'groceries', 152.10, 'expense'],
  ['2026-11-03', 'City Power & Light — electric bill', 'utilities', 118.60, 'expense'],
  ['2026-11-04', 'Fuel — Route 9 Gas', 'transport', 45.90, 'expense'],
  ['2026-11-05', 'Coffee & pastries — Daily Grind', 'dining', 18.40, 'expense'],
  ['2026-11-06', 'Pharmacy — HealthMart', 'health', 36.75, 'expense'],
  ['2026-11-07', "Kids' field trip — science museum", 'kids', 45.00, 'expense'],
  ['2026-11-08', 'Corner Market — weekly groceries', 'groceries', 128.35, 'expense'],
  ['2026-11-09', 'BrightNet — internet', 'utilities', 79.99, 'expense'],
  ['2026-11-10', 'Takeout — Golden Wok', 'dining', 44.20, 'expense'],
  ['2026-11-11', 'Eye exam copay — ClearView Optics', 'health', 65.00, 'expense'],
  ['2026-11-12', 'Fuel — Route 9 Gas', 'transport', 47.60, 'expense'],
  ['2026-11-13', 'Concert tickets — fall folk night', 'entertainment', 96.00, 'expense'],
  ['2026-11-14', 'Farmers market — produce', 'groceries', 61.20, 'expense'],
  ['2026-11-15', 'Salary — Northwind Logistics', 'income', 3425.00, 'income'],
  ['2026-11-15', 'Corner Market — weekly groceries', 'groceries', 171.80, 'expense'],
  ['2026-11-16', 'City Water — water bill', 'utilities', 52.75, 'expense'],
  ['2026-11-17', 'StreamBox — streaming', 'subscriptions', 15.99, 'expense'],
  ['2026-11-18', 'School fundraiser — bake sale', 'kids', 40.00, 'expense'],
  ['2026-11-19', 'Lunch with friends — Riverside Cafe', 'dining', 52.30, 'expense'],
  ['2026-11-20', 'Gym membership — IronWorks', 'health', 39.00, 'expense'],
  ['2026-11-21', 'Corner Market — weekly groceries', 'groceries', 134.55, 'expense'],
  ['2026-11-22', 'Car wash & oil top-up', 'transport', 38.50, 'expense'],
  ['2026-11-23', 'Takeout — Oven & Slice', 'dining', 36.80, 'expense'],
  ['2026-11-24', 'TuneWave — music subscription', 'subscriptions', 10.99, 'expense'],
  ['2026-11-25', 'Thanksgiving groceries — Corner Market', 'groceries', 186.40, 'expense'],
  ['2026-11-26', 'Fuel — Route 9 Gas', 'transport', 43.20, 'expense'],
  ['2026-11-26', 'Movie night — Starlight Cinema', 'entertainment', 31.50, 'expense'],
];

export const TRANSACTIONS = ROWS.map((row, i) => ({
  id: 'tx-' + (i + 1),
  date: row[0],
  description: row[1],
  category: row[2],
  amount: row[3],
  kind: row[4],
}));

export const GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', note: 'Six months of essentials, kept in a high-yield savings account.', target: 12000, saved: 7400 },
  { id: 'goal-vacation', name: 'Summer vacation', note: 'A week at the lake cabin with the kids next July.', target: 3500, saved: 1850 },
  { id: 'goal-car', name: 'New family car', note: 'Replace the 2014 wagon before next winter.', target: 18000, saved: 6200 },
];

export const MONTHS = [
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-10', label: 'October 2026' },
];

export function seedState() {
  return {
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}
