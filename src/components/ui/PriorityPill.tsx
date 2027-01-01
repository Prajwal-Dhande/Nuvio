"use client";

import { PriorityLevel } from "@/store/types";
import { cn } from "@/lib/utils";

const PRIORITY_STYLE: Record<PriorityLevel | "Done", string> = {
  High: "bg-[#3D2222] text-[#E06C65]",
  Medium: "bg-[#3B2E1E] text-[#D99B43]",
  Low: "bg-[#222D36] text-[#7FA6C4]",
  Done: "bg-[#1C3829] text-[#4DAB78]",
};

export function PriorityPill({
  priority,
  onClick,
  title,
  className,
}: {
  priority: PriorityLevel | "Done";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title?: string;
  className?: string;
}) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title ?? "Click to cycle priority"}
        className={cn(
          "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-opacity hover:opacity-85",
          PRIORITY_STYLE[priority],
          className
        )}
      >
        {priority}
      </button>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        PRIORITY_STYLE[priority],
        className
      )}
    >
      {priority}
    </span>
  );
}
