"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/use-user-store";

export default function Home() {
  const router = useRouter();
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (isAuthenticated) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [mounted, isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-cave-bg flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-cave-neon/30 border-t-cave-neon rounded-full animate-spin" />
    </div>
  );
}
