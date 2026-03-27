"use client";

import { useState, useEffect, type ReactNode } from "react";

export function ClientOnly({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-cave-neon/30 border-t-cave-neon rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
