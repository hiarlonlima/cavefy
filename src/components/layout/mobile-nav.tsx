"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Repeat,
  CheckSquare,
  Timer,
  Wallet,
} from "lucide-react";

const mobileNav = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Hábitos", href: "/habits", icon: Repeat },
  { name: "Tarefas", href: "/tasks", icon: CheckSquare },
  { name: "Finanças", href: "/finance", icon: Wallet },
  { name: "Foco", href: "/focus", icon: Timer },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-cave-bg-secondary/95 backdrop-blur-xl border-t border-cave-border safe-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {mobileNav.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className="relative flex-1">
              <div className="flex flex-col items-center gap-0.5 py-2">
                {isActive && (
                  <motion.div
                    layoutId="mobile-active"
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-cave-neon rounded-full shadow-[0_0_8px_rgba(0,255,136,0.5)]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <item.icon
                  className={cn(
                    "w-5 h-5 transition-colors",
                    isActive ? "text-cave-neon" : "text-cave-text-tertiary"
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] font-medium transition-colors",
                    isActive ? "text-cave-neon" : "text-cave-text-tertiary"
                  )}
                >
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
