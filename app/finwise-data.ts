export type SectionId = "dashboard" | "finances" | "nepse" | "risk" | "chat";
export type RecordKind = "expense" | "investment";

export type FinanceRecord = {
  id: number;
  kind: RecordKind;
  title: string;
  category: string;
  amount: number;
  date: string;
};

export type SavingsGoal = {
  id: number;
  name: string;
  target: number;
  saved: number;
};

export type Company = {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  eps: number;
  pe: number;
  bookValue: number;
  history: number[];
};

export const initialIncome = 125000;
export const initialRecords: FinanceRecord[] = [
  { id: 1, kind: "expense", title: "Apartment rent", category: "Housing", amount: 28000, date: "Today" },
  { id: 2, kind: "expense", title: "Groceries", category: "Food & dining", amount: 8450, date: "Yesterday" },
  { id: 3, kind: "expense", title: "NEA electricity bill", category: "Utilities", amount: 2100, date: "Dec 04" },
  { id: 4, kind: "expense", title: "Ride to Patan", category: "Transport", amount: 680, date: "Dec 03" },
  { id: 5, kind: "investment", title: "Nabil Bank", category: "Equity", amount: 15000, date: "Dec 02" },
  { id: 6, kind: "investment", title: "Citizen Investment Trust", category: "Mutual fund", amount: 8000, date: "Dec 01" },
];
export const initialGoals: SavingsGoal[] = [
  { id: 1, name: "Emergency fund", target: 300000, saved: 185000 },
  { id: 2, name: "Dashain travel", target: 80000, saved: 52000 },
];

export const companies: Company[] = [
  { symbol: "NABIL", name: "Nabil Bank Limited", sector: "Commercial Bank", price: 542, change: 1.24, eps: 34.8, pe: 15.6, bookValue: 218.4, history: [34, 39, 37, 45, 42, 52, 48, 57, 54, 68, 62, 74] },
  { symbol: "NICA", name: "NIC Asia Bank Limited", sector: "Commercial Bank", price: 612, change: -0.68, eps: 31.2, pe: 19.6, bookValue: 189.6, history: [58, 53, 59, 49, 55, 48, 51, 44, 49, 40, 43, 38] },
  { symbol: "SHIVM", name: "Shivam Cements Limited", sector: "Manufacturing", price: 728, change: 2.08, eps: 26.4, pe: 27.6, bookValue: 196.1, history: [35, 36, 43, 41, 49, 48, 56, 62, 59, 69, 72, 81] },
  { symbol: "NTC", name: "Nepal Doorsanchar Company", sector: "Telecom", price: 896, change: 0.34, eps: 43.7, pe: 20.5, bookValue: 485.2, history: [69, 74, 68, 76, 73, 78, 76, 82, 79, 86, 83, 88] },
  { symbol: "HIDCL", name: "Hydroelectricity Investment", sector: "Investment", price: 218, change: -1.12, eps: 8.1, pe: 26.9, bookValue: 112.7, history: [72, 68, 74, 65, 70, 61, 64, 58, 62, 53, 57, 49] },
];

export const historicalCashflow = [
  { month: "Jul", income: 118, expense: 77 },
  { month: "Aug", income: 124, expense: 83 },
  { month: "Sep", income: 121, expense: 72 },
  { month: "Oct", income: 132, expense: 91 },
  { month: "Nov", income: 119, expense: 79 },
  { month: "Dec", income: 125, expense: 70 },
];

export const formatNpr = (amount: number, compact = false) => {
  if (compact && amount >= 100000) return `रू ${(amount / 100000).toFixed(1)}L`;
  if (compact && amount >= 1000) return `रू ${(amount / 1000).toFixed(0)}k`;
  return `रू ${Math.round(amount).toLocaleString("en-IN")}`;
};

export function getFinanceSummary(income: number, records: FinanceRecord[]) {
  const expenses = records
    .filter((record) => record.kind === "expense")
    .reduce((total, record) => total + record.amount, 0);
  const investments = records
    .filter((record) => record.kind === "investment")
    .reduce((total, record) => total + record.amount, 0);
  const savings = Math.max(income - expenses - investments, 0);
  return {
    income,
    expenses,
    investments,
    savings,
    savingsRate: income ? Math.round((savings / income) * 100) : 0,
  };
}
