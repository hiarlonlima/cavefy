"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuthStore } from "@/stores/use-auth-store";
import { useUserStore } from "@/stores/use-user-store";
import { resetAllStores } from "@/lib/user-data";

export default function SignupPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const login = useUserStore((s) => s.login);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [mounted, isAuthenticated, router]);

  if (!mounted) return null;
  if (isAuthenticated) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Informe seu nome.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const result = register(name.trim(), email, password);
    if (!result.success) {
      setError(result.error || "Erro ao criar conta.");
      setLoading(false);
      return;
    }

    // Reset all stores in memory AND localStorage for clean new user
    resetAllStores();

    login({
      id: result.user!.id,
      name: result.user!.name,
      email: result.user!.email,
    });

    router.push("/dashboard");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-sm"
    >
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-cave-neon/10 border border-cave-neon/20 flex items-center justify-center glow-green mb-4">
          <Flame className="w-7 h-7 text-cave-neon" />
        </div>
        <h1 className="text-2xl font-bold text-cave-text tracking-tight">
          Cave<span className="text-cave-neon">Fy</span>
        </h1>
        <p className="text-sm text-cave-text-secondary mt-1">Crie sua conta. Comece a evoluir.</p>
      </div>

      {/* Form */}
      <div className="bg-cave-bg-secondary border border-cave-border rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-cave-text">Criar Conta</h2>
          <p className="text-xs text-cave-text-secondary mt-0.5">
            Preencha seus dados para começar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Senha</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
                className="w-full px-3 py-2.5 pr-10 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cave-text-tertiary hover:text-cave-text"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Confirmar Senha</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-cave-red bg-cave-red/10 border border-cave-red/20 rounded-lg px-3 py-2"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-cave-neon text-cave-bg font-semibold text-sm hover:bg-cave-neon-dim transition-colors disabled:opacity-50 glow-green flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-cave-bg/30 border-t-cave-bg rounded-full animate-spin" />
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Criar Conta
              </>
            )}
          </button>
        </form>

        <p className="text-xs text-cave-text-secondary text-center">
          Já tem conta?{" "}
          <Link href="/login" className="text-cave-neon hover:underline font-medium">
            Fazer login
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
