import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info" | "neon" | "purple" | "orange";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  glow?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-cave-bg-tertiary text-cave-text-secondary border-cave-border",
  success: "bg-cave-neon/10 text-cave-neon border-cave-neon/20",
  warning: "bg-cave-yellow/10 text-cave-yellow border-cave-yellow/20",
  error: "bg-cave-red/10 text-cave-red border-cave-red/20",
  info: "bg-cave-cyan/10 text-cave-cyan border-cave-cyan/20",
  neon: "bg-cave-neon/10 text-cave-neon border-cave-neon/30",
  purple: "bg-cave-purple/10 text-cave-purple border-cave-purple/20",
  orange: "bg-cave-orange/10 text-cave-orange border-cave-orange/20",
};

export function Badge({ children, variant = "default", size = "sm", glow = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs",
        variantStyles[variant],
        glow && variant === "neon" && "shadow-[0_0_8px_rgba(0,255,136,0.3)]",
        className
      )}
    >
      {children}
    </span>
  );
}
