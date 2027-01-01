"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  theme: "light" | "dark";
  onToggle: () => void;
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({
  theme,
  onToggle,
  showLabel = false,
  className,
}: ThemeToggleProps) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex h-7 items-center justify-center gap-1.5 rounded-md border px-2 text-[12px] font-medium transition-colors whitespace-nowrap",
        isDark
          ? "border-white/10 bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
          : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111] hover:bg-[#ECECE9]",
        !showLabel && "w-7 px-0",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-[#D99B43]" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[#4B5563]" />
      )}
      {showLabel && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}
