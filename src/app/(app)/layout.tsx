"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import { useUserStore } from "@/stores/use-user-store";
import { useAchievementChecker } from "@/hooks/use-achievement-checker";
import { OnboardingModal } from "@/components/onboarding/onboarding-modal";
import { AchievementToasts } from "@/components/ui/achievement-toasts";

const Sidebar = dynamic(
  () => import("@/components/layout/sidebar").then((m) => ({ default: m.Sidebar })),
  { ssr: false }
);
const MobileNav = dynamic(
  () => import("@/components/layout/mobile-nav").then((m) => ({ default: m.MobileNav })),
  { ssr: false }
);
const TopBar = dynamic(
  () => import("@/components/layout/top-bar").then((m) => ({ default: m.TopBar })),
  { ssr: false }
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const hasCompletedOnboarding = useUserStore((s) => s.hasCompletedOnboarding);
  const [mounted, setMounted] = useState(false);

  // Global achievement checker + ranking sync
  useAchievementChecker();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace("/login");
    }
  }, [mounted, isAuthenticated, router]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-cave-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-cave-neon/30 border-t-cave-neon rounded-full animate-spin" />
          <p className="text-sm text-cave-text-secondary">Carregando CaveFy...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-cave-bg">
      {/* Achievement unlock toasts - global */}
      <AchievementToasts />

      {/* Onboarding overlay */}
      <AnimatePresence>
        {!hasCompletedOnboarding && <OnboardingModal />}
      </AnimatePresence>

      <Sidebar />
      <div className="lg:pl-64">
        <TopBar />
        <main className="px-4 lg:px-6 py-4 lg:py-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
