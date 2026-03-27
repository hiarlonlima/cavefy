"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { saveUserData } from "@/lib/user-data";
import {
  LayoutDashboard,
  Repeat,
  CheckSquare,
  Target,
  Timer,
  Trophy,
  Medal,
  History,
  Flame,
  Coins,
  Wallet,
  LogOut,
} from "lucide-react";
import { XpBar } from "@/components/ui/xp-bar";
import { useUserStore } from "@/stores/use-user-store";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Hábitos", href: "/habits", icon: Repeat },
  { name: "Tarefas", href: "/tasks", icon: CheckSquare },
  { name: "Metas", href: "/goals", icon: Target },
  { name: "Finanças", href: "/finance", icon: Wallet },
  { name: "Foco", href: "/focus", icon: Timer },
  { name: "Ranking", href: "/ranking", icon: Trophy },
  { name: "Conquistas", href: "/achievements", icon: Medal },
  { name: "Histórico", href: "/history", icon: History },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUserStore();

  function handleLogout() {
    saveUserData(user.id);
    user.logout();
    router.push("/login");
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-cave-bg-secondary border-r border-cave-border z-40">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-cave-border">
        <div className="w-9 h-9 rounded-xl bg-cave-neon/10 border border-cave-neon/20 flex items-center justify-center glow-green">
          <Flame className="w-5 h-5 text-cave-neon" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-cave-text tracking-tight">
            Cave<span className="text-cave-neon">Fy</span>
          </h1>
          <p className="text-[10px] text-cave-text-tertiary -mt-0.5">Level up your life</p>
        </div>
      </div>

      {/* User Stats */}
      <div className="px-4 py-4 border-b border-cave-border space-y-3">
        <XpBar totalXp={user.xp} compact />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Coins className="w-3.5 h-3.5 text-cave-yellow" />
            <span className="text-xs font-semibold text-cave-text">{user.coins}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-cave-orange" />
            <span className="text-xs font-semibold text-cave-text">{user.streak} dias</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href}>
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-cave-neon/8 border border-cave-neon/15 rounded-xl"
                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                  />
                )}
                <div
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    isActive
                      ? "text-cave-neon"
                      : "text-cave-text-secondary hover:text-cave-text hover:bg-cave-hover"
                  )}
                >
                  <item.icon className="w-[18px] h-[18px]" />
                  <span>{item.name}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-cave-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cave-text-secondary hover:text-cave-red hover:bg-cave-red/5 transition-colors w-full"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
