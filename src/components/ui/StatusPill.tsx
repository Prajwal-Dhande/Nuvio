"use client";

import { LibraryStatus } from "@/store/types";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<LibraryStatus, { pill: string; dot: string }> = {
  Done: { pill: "bg-[#1C3829] text-[#4DAB78]", dot: "bg-[#4DAB78]" },
  "In Progress": { pill: "bg-[#1D2D3E] text-[#529CCA]", dot: "bg-[#529CCA]" },
  "In Review": { pill: "bg-[#3B2E1E] text-[#D99B43]", dot: "bg-[#D99B43]" },
  Blocked: { pill: "bg-[#3D2222] text-[#E06C65]", dot: "bg-[#E06C65]" },
  Design: { pill: "bg-[#2D243B] text-[#A78BFA]", dot: "bg-[#A78BFA]" },
};

interface StatusPillProps {
  status: LibraryStatus;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title?: string;
  className?: string;
}

export function StatusPill({ status, onClick, title, className }: StatusPillProps) {
  const styles = STATUS_STYLE[status];
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title ?? "Click to cycle status"}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-opacity hover:opacity-85",
          styles.pill,
          className
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} />
        {status}
      </button>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        styles.pill,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} />
      {status}
    </span>
  );
}

const GENERIC_PILL_STYLE: Record<string, string> = {
  Completed: "bg-[#1C3829] text-[#4DAB78]",
  "In Progress": "bg-[#3B2E1E] text-[#D99B43]",
  "In Review": "bg-[#1D2D3E] text-[#529CCA]",
  Planned: "bg-[#2B2B2B] text-[#9B9A97]",
  Engineering: "bg-[#1D2D3E] text-[#529CCA]",
  Design: "bg-[#2D243B] text-[#A78BFA]",
  Marketing: "bg-[#1C3829] text-[#4DAB78]",
  Product: "bg-[#1D2D3E] text-[#529CCA]",
  QA: "bg-[#3D2222] text-[#E06C65]",
};

export function SemanticTag({
  label,
  className,
  onClick,
}: {
  label: string;
  className?: string;
  onClick?: () => void;
}) {
  const tone = GENERIC_PILL_STYLE[label] ?? "bg-[#2A2A2A] text-[#9B9A97]";
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-opacity hover:opacity-85",
          tone,
          className
        )}
      >
        {label}
      </button>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        tone,
        className
      )}
    >
      {label}
    </span>
  );
}
