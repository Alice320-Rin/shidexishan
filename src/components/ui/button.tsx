import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "seal" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--ink-green)] text-[var(--paper)] hover:bg-[var(--ink-green-deep)] shadow-[0_2px_0_rgba(30,60,50,0.25)]",
  secondary:
    "bg-[var(--paper-bright)] text-[var(--ink)] border border-[var(--ink-muted)]/35 hover:border-[var(--ink-green)] hover:text-[var(--ink-green)]",
  ghost: "bg-transparent text-[var(--ink)] hover:bg-[var(--mist)]/60",
  seal: "bg-[var(--seal)] text-[var(--paper-bright)] hover:bg-[var(--seal-deep)] tracking-[0.2em]",
  danger:
    "bg-[var(--seal)]/90 text-[var(--paper-bright)] hover:bg-[var(--seal-deep)]",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-all active:translate-y-px disabled:opacity-45 disabled:pointer-events-none",
          size === "sm" && "px-3 py-1.5 text-sm",
          size === "md" && "px-4 py-2.5 text-base",
          size === "lg" && "px-6 py-3.5 text-lg",
          variants[variant],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
