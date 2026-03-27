import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TransactionType = "income" | "expense";

export type TransactionCategory =
  | "salary"
  | "freelance"
  | "investment"
  | "food"
  | "transport"
  | "housing"
  | "health"
  | "education"
  | "entertainment"
  | "shopping"
  | "bills"
  | "subscription"
  | "transfer"
  | "other";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: TransactionCategory;
  date: string;
  receiptUrl?: string;
  source: "manual" | "chat" | "receipt";
  createdAt: string;
}

export interface Budget {
  category: TransactionCategory;
  limit: number;
  spent: number;
}

interface FinanceState {
  transactions: Transaction[];
  monthlyBudget: number;

  addTransaction: (transaction: Transaction) => void;
  removeTransaction: (id: string) => void;
  setMonthlyBudget: (budget: number) => void;
  reset: () => void;

  // Computed helpers
  getMonthTransactions: (month?: string) => Transaction[];
  getBalance: () => number;
  getMonthIncome: () => number;
  getMonthExpenses: () => number;
}

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7); // "2026-03"
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      transactions: [],
      monthlyBudget: 0,

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [transaction, ...state.transactions],
        })),

      removeTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),

      setMonthlyBudget: (budget) => set({ monthlyBudget: budget }),

      reset: () => set({ transactions: [], monthlyBudget: 0 }),

      getMonthTransactions: (month) => {
        const m = month || getCurrentMonth();
        return get().transactions.filter((t) => t.date.startsWith(m));
      },

      getBalance: () => {
        const txs = get().transactions;
        return txs.reduce(
          (acc, t) => acc + (t.type === "income" ? t.amount : -t.amount),
          0
        );
      },

      getMonthIncome: () => {
        const m = getCurrentMonth();
        return get()
          .transactions.filter((t) => t.date.startsWith(m) && t.type === "income")
          .reduce((acc, t) => acc + t.amount, 0);
      },

      getMonthExpenses: () => {
        const m = getCurrentMonth();
        return get()
          .transactions.filter((t) => t.date.startsWith(m) && t.type === "expense")
          .reduce((acc, t) => acc + t.amount, 0);
      },
    }),
    {
      name: "cavefy-finance",
    }
  )
);

// Category labels and icons
export const categoryConfig: Record<
  TransactionCategory,
  { label: string; emoji: string; color: string }
> = {
  salary: { label: "Salário", emoji: "💰", color: "#00ff88" },
  freelance: { label: "Freelance", emoji: "💻", color: "#00e5ff" },
  investment: { label: "Investimento", emoji: "📈", color: "#b44aff" },
  food: { label: "Alimentação", emoji: "🍔", color: "#ff8a00" },
  transport: { label: "Transporte", emoji: "🚗", color: "#ffd600" },
  housing: { label: "Moradia", emoji: "🏠", color: "#00e5ff" },
  health: { label: "Saúde", emoji: "🏥", color: "#ff2d78" },
  education: { label: "Educação", emoji: "📚", color: "#b44aff" },
  entertainment: { label: "Lazer", emoji: "🎮", color: "#ff8a00" },
  shopping: { label: "Compras", emoji: "🛒", color: "#ffd600" },
  bills: { label: "Contas", emoji: "📄", color: "#ff3a3a" },
  subscription: { label: "Assinatura", emoji: "📱", color: "#00e5ff" },
  transfer: { label: "Transferência", emoji: "🔄", color: "#8b8fa3" },
  other: { label: "Outros", emoji: "📌", color: "#8b8fa3" },
};
