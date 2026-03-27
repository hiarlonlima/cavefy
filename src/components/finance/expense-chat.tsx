"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  useFinanceStore,
  categoryConfig,
  type Transaction,
  type TransactionCategory,
} from "@/stores/use-finance-store";
import { Send, Camera, Image as ImageIcon, Bot, User, Check, Loader2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  transaction?: Transaction;
  timestamp: string;
}

// Parse expense from natural language
function parseExpense(text: string): {
  amount: number | null;
  description: string;
  category: TransactionCategory;
} {
  const normalized = text.toLowerCase().trim();

  // Try to extract amount - patterns: R$50, 50 reais, 50,00, R$ 150.50, etc.
  const amountPatterns = [
    /r\$\s*([\d.,]+)/i,
    /([\d.,]+)\s*(?:reais|real|r\$)/i,
    /(?:gastei|paguei|custou|comprei por|foi)\s*(?:r\$\s*)?([\d.,]+)/i,
    /(?:de\s+)?([\d.,]+)(?:\s+(?:no|na|em|do|da|pra|para))/i,
    /([\d.,]+)/,
  ];

  let amount: number | null = null;
  for (const pattern of amountPatterns) {
    const match = normalized.match(pattern);
    if (match) {
      const raw = match[1].replace(/\./g, "").replace(",", ".");
      const parsed = parseFloat(raw);
      if (!isNaN(parsed) && parsed > 0 && parsed < 1_000_000) {
        amount = parsed;
        break;
      }
    }
  }

  // Detect category from keywords
  const categoryKeywords: Record<TransactionCategory, string[]> = {
    food: ["almoço", "janta", "jantar", "café", "lanche", "restaurante", "ifood", "pizza", "hamburguer", "comida", "mercado", "supermercado", "feira", "padaria", "açougue", "marmita", "sushi", "delivery", "uber eats", "rappi"],
    transport: ["uber", "99", "gasolina", "combustível", "estacionamento", "ônibus", "metrô", "passagem", "táxi", "pedágio", "posto"],
    housing: ["aluguel", "condomínio", "iptu", "luz", "energia", "água", "gás", "internet", "manutenção da casa"],
    health: ["farmácia", "remédio", "consulta", "médico", "dentista", "plano de saúde", "academia", "suplemento", "hospital", "exame"],
    education: ["curso", "livro", "faculdade", "escola", "material", "mensalidade", "aula"],
    entertainment: ["cinema", "show", "festa", "bar", "balada", "ingresso", "streaming", "jogo", "game", "cerveja", "happy hour"],
    shopping: ["roupa", "sapato", "tênis", "camisa", "calça", "shopping", "loja", "presente", "acessório", "eletrônico", "celular"],
    bills: ["conta", "fatura", "boleto", "parcela", "imposto", "multa", "cartão"],
    subscription: ["netflix", "spotify", "amazon", "disney", "hbo", "youtube", "apple", "assinatura", "plano"],
    salary: ["salário", "pagamento", "freelance", "recebi", "renda"],
    freelance: ["freela", "freelance", "job", "projeto", "cliente pagou"],
    investment: ["investimento", "rendimento", "dividendo", "ação", "fundo"],
    transfer: ["pix", "transferência", "ted", "doc", "empréstimo"],
    other: [],
  };

  let detectedCategory: TransactionCategory = "other";
  let maxMatches = 0;

  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    const matches = keywords.filter((kw) => normalized.includes(kw)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      detectedCategory = cat as TransactionCategory;
    }
  }

  // Build description: clean up the original text
  let description = text.trim();
  if (description.length > 60) {
    description = description.slice(0, 57) + "...";
  }

  return { amount, description, category: detectedCategory };
}

// Parse receipt from "image" - simulated OCR
function parseReceipt(fileName: string): {
  amount: number;
  description: string;
  category: TransactionCategory;
  items: string[];
} {
  // Simulate receipt parsing with random realistic data
  const receiptTemplates = [
    { description: "Supermercado Extra", category: "food" as const, amount: 127.45, items: ["Arroz 5kg", "Feijão", "Carne", "Legumes", "Frutas"] },
    { description: "Posto Shell", category: "transport" as const, amount: 189.90, items: ["Gasolina comum 38L"] },
    { description: "Farmácia São Paulo", category: "health" as const, amount: 67.80, items: ["Dipirona", "Vitamina C", "Band-aid"] },
    { description: "Restaurante Sabor", category: "food" as const, amount: 45.90, items: ["Prato executivo", "Suco natural"] },
    { description: "iFood Delivery", category: "food" as const, amount: 38.50, items: ["Hambúrguer artesanal", "Batata frita", "Refrigerante"] },
  ];

  const template = receiptTemplates[Math.floor(Math.random() * receiptTemplates.length)];
  return template;
}

export function ExpenseChat() {
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Olá! Sou seu assistente financeiro. Você pode:\n\n" +
        '• Digitar o que gastou: "Gastei 45 reais no almoço"\n' +
        '• Informar receita: "Recebi 3000 de salário"\n' +
        "• Enviar foto de comprovante (clique no ícone de câmera)\n\n" +
        "Vou categorizar e registrar tudo automaticamente!",
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function addMessage(msg: Omit<ChatMessage, "id" | "timestamp">) {
    const newMsg: ChatMessage = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMsg]);
    return newMsg;
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || isProcessing) return;

    setInput("");
    addMessage({ role: "user", content: text });
    setIsProcessing(true);

    // Simulate processing delay
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 500));

    const parsed = parseExpense(text);

    // Check if it's income
    const incomeKeywords = ["recebi", "salário", "renda", "freelance", "pagamento", "ganhei", "entrou"];
    const isIncome = incomeKeywords.some((kw) => text.toLowerCase().includes(kw));

    if (!parsed.amount) {
      addMessage({
        role: "assistant",
        content:
          "Não consegui identificar o valor. Tente algo como:\n\n" +
          '"Gastei R$50 no almoço"\n' +
          '"Uber 25 reais"\n' +
          '"Recebi 3000 de salário"',
      });
      setIsProcessing(false);
      return;
    }

    const type = isIncome ? "income" : "expense";
    const cfg = categoryConfig[parsed.category];

    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      type: type as "income" | "expense",
      amount: parsed.amount,
      description: parsed.description,
      category: parsed.category,
      date: new Date().toISOString().split("T")[0],
      source: "chat",
      createdAt: new Date().toISOString(),
    };

    addTransaction(transaction);

    const formatAmount = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(parsed.amount);

    addMessage({
      role: "assistant",
      content: isIncome
        ? `${cfg.emoji} Receita registrada!\n\n**${formatAmount}** — ${parsed.description}\nCategoria: ${cfg.label}`
        : `${cfg.emoji} Despesa registrada!\n\n**${formatAmount}** — ${parsed.description}\nCategoria: ${cfg.label}\n\nLembre-se: cada real economizado é um passo a mais na sua evolução!`,
      transaction,
    });

    setIsProcessing(false);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create a local URL for the image preview
    const imageUrl = URL.createObjectURL(file);

    addMessage({
      role: "user",
      content: `📸 Comprovante enviado: ${file.name}`,
      imageUrl,
    });

    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

    const receipt = parseReceipt(file.name);

    const transaction: Transaction = {
      id: `tx-${Date.now()}`,
      type: "expense",
      amount: receipt.amount,
      description: receipt.description,
      category: receipt.category,
      date: new Date().toISOString().split("T")[0],
      receiptUrl: imageUrl,
      source: "receipt",
      createdAt: new Date().toISOString(),
    };

    addTransaction(transaction);

    const cfg = categoryConfig[receipt.category];
    const formatAmount = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(receipt.amount);

    addMessage({
      role: "assistant",
      content:
        `📋 Comprovante processado!\n\n` +
        `**${receipt.description}**\n` +
        `${cfg.emoji} Categoria: ${cfg.label}\n` +
        `💰 Total: **${formatAmount}**\n\n` +
        `Itens identificados:\n${receipt.items.map((i) => `• ${i}`).join("\n")}`,
      transaction,
    });

    setIsProcessing(false);
    // Reset the file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="cave-card flex flex-col h-[60vh] lg:h-[65vh]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex gap-2.5", msg.role === "user" ? "flex-row-reverse" : "")}
            >
              {/* Avatar */}
              <div
                className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                  msg.role === "assistant"
                    ? "bg-cave-purple/15 border border-cave-purple/20"
                    : "bg-cave-neon/15 border border-cave-neon/20"
                )}
              >
                {msg.role === "assistant" ? (
                  <Bot className="w-3.5 h-3.5 text-cave-purple" />
                ) : (
                  <User className="w-3.5 h-3.5 text-cave-neon" />
                )}
              </div>

              {/* Bubble */}
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3 text-sm",
                  msg.role === "assistant"
                    ? "bg-cave-bg-tertiary border border-cave-border text-cave-text"
                    : "bg-cave-neon/10 border border-cave-neon/15 text-cave-text"
                )}
              >
                {msg.imageUrl && (
                  <div className="mb-2 rounded-lg overflow-hidden border border-cave-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={msg.imageUrl}
                      alt="Comprovante"
                      className="w-full max-h-48 object-cover"
                    />
                  </div>
                )}
                <div className="whitespace-pre-wrap leading-relaxed">
                  {msg.content.split("**").map((part, i) =>
                    i % 2 === 1 ? (
                      <strong key={i} className="font-bold text-cave-text">
                        {part}
                      </strong>
                    ) : (
                      <span key={i}>{part}</span>
                    )
                  )}
                </div>
                {msg.transaction && (
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-cave-neon font-medium">
                    <Check className="w-3 h-3" />
                    Registrado automaticamente
                  </div>
                )}
                <p className="text-[10px] text-cave-text-tertiary mt-1.5">{msg.timestamp}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2.5"
          >
            <div className="w-7 h-7 rounded-lg bg-cave-purple/15 border border-cave-purple/20 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-cave-purple" />
            </div>
            <div className="bg-cave-bg-tertiary border border-cave-border rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-cave-purple animate-spin" />
              <span className="text-xs text-cave-text-secondary">Processando...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-cave-border p-3">
        <div className="flex items-end gap-2">
          {/* Image upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="p-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-cave-text-secondary hover:text-cave-purple hover:border-cave-purple/30 transition-colors disabled:opacity-40"
          >
            <Camera className="w-5 h-5" />
          </button>

          {/* Text input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Ex: "Gastei 45 no almoço"'
              disabled={isProcessing}
              className="w-full px-4 py-2.5 pr-12 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors disabled:opacity-40"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isProcessing}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-cave-neon text-cave-bg disabled:opacity-30 hover:bg-cave-neon-dim transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
