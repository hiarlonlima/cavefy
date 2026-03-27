"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserStore } from "@/stores/use-user-store";
import { useAuthStore } from "@/stores/use-auth-store";
import {
  Flame,
  CheckSquare,
  Repeat,
  Timer,
  Trophy,
  Wallet,
  Zap,
  ArrowRight,
  Rocket,
} from "lucide-react";

interface Step {
  icon: React.ElementType;
  color: string;
  title: string;
  description: string;
  detail: string;
}

const steps: Step[] = [
  {
    icon: Flame,
    color: "text-cave-neon",
    title: "Bem-vindo ao CaveFy!",
    description: "Sua plataforma de evolução pessoal com gamificação.",
    detail:
      "Aqui você organiza hábitos, tarefas, metas e finanças — e ganha XP, moedas e sobe no ranking a cada ação positiva. Quanto mais consistente, mais você evolui.",
  },
  {
    icon: Repeat,
    color: "text-cave-neon",
    title: "Hábitos Diários",
    description: "Construa rotinas que transformam.",
    detail:
      "Crie hábitos diários ou semanais. A cada dia que você completa, seu streak cresce e o bônus de XP aumenta. Quebre o streak e perca moedas. Consistência é tudo.",
  },
  {
    icon: CheckSquare,
    color: "text-cave-cyan",
    title: "Tarefas & Metas",
    description: "Do micro ao macro, tudo organizado.",
    detail:
      "Crie tarefas com prioridade e dificuldade — quanto mais difícil, mais XP. Vincule tarefas a metas de curto, médio ou longo prazo e veja seu progresso crescer.",
  },
  {
    icon: Timer,
    color: "text-cave-purple",
    title: "Modo Foco",
    description: "Pomodoro e Deep Work integrados.",
    detail:
      "Use o timer para sessões de foco intenso. Cada minuto focado gera XP. Complete sessões inteiras para bônus extra. Acompanhe seu tempo focado por dia.",
  },
  {
    icon: Wallet,
    color: "text-cave-yellow",
    title: "Controle Financeiro",
    description: "Suas finanças em um só lugar.",
    detail:
      "Registre receitas e despesas manualmente ou pelo chat inteligente — basta digitar o que gastou ou enviar a foto do comprovante. Tudo é categorizado automaticamente.",
  },
  {
    icon: Trophy,
    color: "text-cave-orange",
    title: "Ranking & Conquistas",
    description: "Compita. Evolua. Domine.",
    detail:
      "Suba no ranking global com base em XP e consistência. Desbloqueie badges de diferentes raridades. Inatividade gera penalidade — o sistema recompensa quem não para.",
  },
];

export function OnboardingModal() {
  const [currentStep, setCurrentStep] = useState(0);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);
  const userId = useUserStore((s) => s.id);
  const markOnboardingComplete = useAuthStore((s) => s.markOnboardingComplete);
  const name = useUserStore((s) => s.name);

  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;
  const Icon = step.icon;

  function finishOnboarding() {
    completeOnboarding();
    markOnboardingComplete(userId);
  }

  function handleNext() {
    if (isLast) {
      finishOnboarding();
    } else {
      setCurrentStep((s) => s + 1);
    }
  }

  function handleSkip() {
    finishOnboarding();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
    >
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-cave-bg-secondary border border-cave-border rounded-3xl p-8 space-y-6 relative overflow-hidden"
      >
        {/* Background glow */}
        <div
          className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              currentStep === 0
                ? "#00ff88"
                : currentStep === 4
                ? "#ffd600"
                : "#00e5ff",
          }}
        />

        {/* Step indicator */}
        <div className="flex items-center justify-between relative">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === currentStep
                    ? "w-6 bg-cave-neon"
                    : i < currentStep
                    ? "w-3 bg-cave-neon/40"
                    : "w-3 bg-cave-bg-tertiary"
                }`}
              />
            ))}
          </div>
          {!isLast && (
            <button
              onClick={handleSkip}
              className="text-xs text-cave-text-tertiary hover:text-cave-text-secondary transition-colors"
            >
              Pular
            </button>
          )}
        </div>

        {/* Content */}
        <div className="text-center space-y-4 relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
            className="w-16 h-16 rounded-2xl bg-cave-bg-tertiary border border-cave-border flex items-center justify-center mx-auto"
          >
            <Icon className={`w-8 h-8 ${step.color}`} />
          </motion.div>

          <div>
            <h2 className="text-xl font-bold text-cave-text">
              {currentStep === 0
                ? step.title.replace("CaveFy", `CaveFy, ${name}`)
                : step.title}
            </h2>
            <p className="text-sm text-cave-neon font-medium mt-1">{step.description}</p>
          </div>

          <p className="text-sm text-cave-text-secondary leading-relaxed">{step.detail}</p>
        </div>

        {/* Action */}
        <button
          onClick={handleNext}
          className="w-full py-3.5 rounded-xl bg-cave-neon text-cave-bg font-semibold text-sm hover:bg-cave-neon-dim transition-colors glow-green flex items-center justify-center gap-2"
        >
          {isLast ? (
            <>
              <Rocket className="w-4 h-4" />
              Começar a Evoluir
            </>
          ) : (
            <>
              Próximo
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
