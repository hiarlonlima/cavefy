"use client";

import { useRouter } from "next/navigation";
import { Flame, Coins, Bell, Star, LogOut } from "lucide-react";
import { levelFromXp, formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/stores/use-user-store";
import { saveUserData } from "@/lib/user-data";

export function TopBar() {
  const router = useRouter();
  const user = useUserStore();
  const { level } = levelFromXp(user.xp);

  function handleLogout() {
    saveUserData(user.id);
    user.logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 bg-cave-bg-secondary/80 backdrop-blur-xl border-b border-cave-border">
      <div className="flex items-center justify-between px-4 lg:px-6 h-14">
        {/* Mobile: Logo */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="w-7 h-7 rounded-lg bg-cave-neon/10 border border-cave-neon/20 flex items-center justify-center">
            <Flame className="w-4 h-4 text-cave-neon" />
          </div>
          <span className="text-base font-bold text-cave-text tracking-tight">
            Cave<span className="text-cave-neon">Fy</span>
          </span>
        </div>

        {/* Desktop: User greeting */}
        <div className="hidden lg:block">
          <p className="text-sm text-cave-text-secondary">
            Olá, <span className="text-cave-text font-medium">{user.name}</span>
          </p>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-cave-yellow/8 border border-cave-yellow/15">
            <Star className="w-3.5 h-3.5 text-cave-yellow fill-cave-yellow" />
            <span className="text-xs font-bold text-cave-yellow">{level}</span>
          </div>

          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-cave-yellow/8 border border-cave-yellow/15">
            <Coins className="w-3.5 h-3.5 text-cave-yellow" />
            <span className="text-xs font-bold text-cave-text">{formatNumber(user.coins)}</span>
          </div>

          <div
            className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-lg",
              user.streak > 0
                ? "bg-cave-orange/8 border border-cave-orange/15"
                : "bg-cave-bg-tertiary border border-cave-border"
            )}
          >
            <Flame
              className={cn(
                "w-3.5 h-3.5",
                user.streak > 0 ? "text-cave-orange" : "text-cave-text-tertiary"
              )}
            />
            <span className="text-xs font-bold text-cave-text">{user.streak}</span>
          </div>

          <button className="relative p-2 rounded-lg hover:bg-cave-hover transition-colors">
            <Bell className="w-4.5 h-4.5 text-cave-text-secondary" />
          </button>

          {/* Mobile logout */}
          <button
            onClick={handleLogout}
            className="lg:hidden p-2 rounded-lg hover:bg-cave-red/10 transition-colors"
          >
            <LogOut className="w-4 h-4 text-cave-text-secondary" />
          </button>
        </div>
      </div>
    </header>
  );
}
