"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  checked,
  onChange,
  ariaLabel,
  size = "sm",
  variant = "square",
}: {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
  size?: "sm" | "md";
  variant?: "square" | "circle";
}) {
  const dim = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={cn(
        "inline-flex shrink-0 items-center justify-center transition-colors",
        dim,
        variant === "circle" ? "rounded-full" : "rounded-[3px]",
        checked
          ? "bg-[#2383E2] border border-[#2383E2] text-white"
          : "bg-transparent border border-[#525252] hover:border-[#8C8C8C]"
      )}
    >
      {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
    </button>
  );
}
