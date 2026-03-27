"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  useFinanceStore,
  categoryConfig,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
} from "@/stores/use-finance-store";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  ArrowUpRight,
  ArrowDownRight,
  MessageCircle,
  Receipt,
  Trash2,
} from "lucide-react";
import { ExpenseChat } from "@/components/finance/expense-chat";

type TabView = "overview" | "chat";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function AddTransactionModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (tx: Transaction) => void;
}) {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TransactionCategory>("other");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const categories = Object.entries(categoryConfig).filter(([key]) => {
    if (type === "income") return ["salary", "freelance", "investment", "other"].includes(key);
    return !["salary", "freelance", "investment"].includes(key);
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(",", "."));
    if (!numAmount || !description.trim()) return;

    onAdd({
      id: `tx-${Date.now()}`,
      type,
      amount: numAmount,
      description: description.trim(),
      category,
      date,
      source: "manual",
      createdAt: new Date().toISOString(),
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="w-full max-w-md bg-cave-bg-secondary border border-cave-border rounded-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-cave-text">Nova Transação</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-cave-hover">
            <X className="w-5 h-5 text-cave-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setType("expense"); setCategory("other"); }}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors",
                type === "expense"
                  ? "bg-cave-red/10 border-cave-red/20 text-cave-red"
                  : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary"
              )}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => { setType("income"); setCategory("salary"); }}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors",
                type === "income"
                  ? "bg-cave-neon/10 border-cave-neon/20 text-cave-neon"
                  : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary"
              )}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Valor (R$)</label>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ""))}
              placeholder="0,00"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-lg font-bold text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Descrição</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Almoço no restaurante"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Categoria</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key as TransactionCategory)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5",
                    category === key
                      ? "bg-cave-neon/10 border-cave-neon/30 text-cave-neon"
                      : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary hover:border-cave-border-active"
                  )}
                >
                  <span>{cfg.emoji}</span>
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Data</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text focus:outline-none focus:border-cave-neon/50"
            />
          </div>

          <button
            type="submit"
            className={cn(
              "w-full py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2",
              type === "expense"
                ? "bg-cave-red text-white hover:bg-cave-red/80"
                : "bg-cave-neon text-cave-bg hover:bg-cave-neon-dim glow-green"
            )}
          >
            <Plus className="w-4 h-4" />
            {type === "expense" ? "Registrar Despesa" : "Registrar Receita"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function FinancePage() {
  const transactions = useFinanceStore((s) => s.transactions);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const removeTransaction = useFinanceStore((s) => s.removeTransaction);
  const getBalance = useFinanceStore((s) => s.getBalance);
  const getMonthIncome = useFinanceStore((s) => s.getMonthIncome);
  const getMonthExpenses = useFinanceStore((s) => s.getMonthExpenses);

  const [showModal, setShowModal] = useState(false);
  const [tab, setTab] = useState<TabView>("overview");

  const balance = getBalance();
  const income = getMonthIncome();
  const expenses = getMonthExpenses();

  // Group transactions by date
  const grouped = transactions.reduce<Record<string, Transaction[]>>((acc, tx) => {
    if (!acc[tx.date]) acc[tx.date] = [];
    acc[tx.date].push(tx);
    return acc;
  }, {});

  // Category breakdown for expenses
  const categoryBreakdown = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const sortedCategories = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-cave-text">Finanças</h1>
          <p className="text-sm text-cave-text-secondary mt-0.5">Controle total do seu dinheiro</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cave-neon/10 border border-cave-neon/20 text-cave-neon text-sm font-medium hover:bg-cave-neon/15 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova
        </button>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("overview")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors",
            tab === "overview"
              ? "bg-cave-neon/10 border-cave-neon/20 text-cave-neon"
              : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary"
          )}
        >
          <Wallet className="w-4 h-4" />
          Visão Geral
        </button>
        <button
          onClick={() => setTab("chat")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors",
            tab === "chat"
              ? "bg-cave-purple/10 border-cave-purple/20 text-cave-purple"
              : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary"
          )}
        >
          <MessageCircle className="w-4 h-4" />
          Chat de Despesas
        </button>
      </div>

      {tab === "chat" ? (
        <ExpenseChat />
      ) : (
        <>
          {/* Balance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="cave-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4 text-cave-text-secondary" />
                <span className="text-xs text-cave-text-secondary">Saldo</span>
              </div>
              <p
                className={cn(
                  "text-xl font-bold",
                  balance >= 0 ? "text-cave-neon" : "text-cave-red"
                )}
              >
                {formatCurrency(balance)}
              </p>
            </div>

            <div className="cave-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUpRight className="w-4 h-4 text-cave-neon" />
                <span className="text-xs text-cave-text-secondary">Receitas (mês)</span>
              </div>
              <p className="text-xl font-bold text-cave-neon">{formatCurrency(income)}</p>
            </div>

            <div className="cave-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDownRight className="w-4 h-4 text-cave-red" />
                <span className="text-xs text-cave-text-secondary">Despesas (mês)</span>
              </div>
              <p className="text-xl font-bold text-cave-red">{formatCurrency(expenses)}</p>
            </div>
          </div>

          {/* Category breakdown */}
          {sortedCategories.length > 0 && (
            <div className="cave-card p-4 space-y-3">
              <h3 className="text-sm font-semibold text-cave-text">Gastos por Categoria</h3>
              <div className="space-y-2">
                {sortedCategories.map(([cat, amount]) => {
                  const cfg = categoryConfig[cat as TransactionCategory];
                  const pct = expenses > 0 ? (amount / expenses) * 100 : 0;
                  return (
                    <div key={cat} className="flex items-center gap-3">
                      <span className="text-base w-6 text-center">{cfg.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-cave-text">{cfg.label}</span>
                          <span className="text-xs font-bold text-cave-text">
                            {formatCurrency(amount)}
                          </span>
                        </div>
                        <div className="h-1.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: cfg.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Transaction List */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-cave-text">Transações</h3>

            {Object.keys(grouped).length === 0 && (
              <div className="text-center py-12 cave-card">
                <Receipt className="w-8 h-8 text-cave-text-tertiary mx-auto mb-2" />
                <p className="text-sm text-cave-text-tertiary">
                  Nenhuma transação registrada
                </p>
                <p className="text-xs text-cave-text-tertiary mt-1">
                  Adicione manualmente ou use o chat de despesas
                </p>
              </div>
            )}

            {Object.entries(grouped).map(([date, txs]) => (
              <div key={date}>
                <p className="text-xs font-bold text-cave-text-secondary uppercase tracking-wider mb-2">
                  {date}
                </p>
                <div className="space-y-2">
                  {txs.map((tx) => {
                    const cfg = categoryConfig[tx.category];
                    return (
                      <motion.div
                        key={tx.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-cave-bg-tertiary/50 border border-cave-border group"
                      >
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base bg-cave-bg-secondary border border-cave-border">
                          {cfg.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-cave-text truncate">
                            {tx.description}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-cave-text-tertiary">{cfg.label}</span>
                            {tx.source === "chat" && (
                              <span className="text-[8px] px-1.5 py-0.5 rounded bg-cave-purple/10 text-cave-purple font-bold">
                                VIA CHAT
                              </span>
                            )}
                            {tx.source === "receipt" && (
                              <span className="text-[8px] px-1.5 py-0.5 rounded bg-cave-cyan/10 text-cave-cyan font-bold">
                                COMPROVANTE
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <p
                            className={cn(
                              "text-sm font-bold",
                              tx.type === "income" ? "text-cave-neon" : "text-cave-red"
                            )}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {formatCurrency(tx.amount)}
                          </p>
                          <button
                            onClick={() => removeTransaction(tx.id)}
                            className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-cave-red/10 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-cave-red" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <AnimatePresence>
        {showModal && (
          <AddTransactionModal
            onClose={() => setShowModal(false)}
            onAdd={addTransaction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
