"use client";

import { cn } from "@/lib/utils";

export function Avatar({
  initials,
  color = "#2383E2",
  size = "sm",
  title,
  className,
}: {
  initials: string;
  color?: string;
  size?: "xs" | "sm" | "md";
  title?: string;
  className?: string;
}) {
  const sizes = {
    xs: "h-4 w-4 text-[9px]",
    sm: "h-5 w-5 text-[9.5px]",
    md: "h-6 w-6 text-[10px]",
  };
  return (
    <span
      title={title}
      style={{ backgroundColor: color }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-1 ring-[#191919] select-none",
        sizes[size],
        className
      )}
    >
      {initials}
    </span>
  );
}

export function AvatarGroup({
  members,
  extraCount = 0,
  size = "sm",
  darkRing = true,
}: {
  members: { initials: string; color: string; name?: string }[];
  extraCount?: number;
  size?: "xs" | "sm" | "md";
  darkRing?: boolean;
}) {
  const sizes = {
    xs: "h-4 w-4 text-[9px]",
    sm: "h-5 w-5 text-[9.5px]",
    md: "h-6 w-6 text-[10px]",
  };
  return (
    <div className="flex items-center -space-x-1.5">
      {members.map((m, i) => (
        <span
          key={`${m.initials}-${i}`}
          title={m.name}
          style={{ backgroundColor: m.color }}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white select-none",
            darkRing ? "ring-1 ring-[#191919]" : "ring-1 ring-white",
            sizes[size]
          )}
        >
          {m.initials}
        </span>
      ))}
      {extraCount > 0 && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full px-1.5 font-medium select-none",
            darkRing
              ? "bg-[#2F2F2F] text-[#EBEBEB] ring-1 ring-[#191919]"
              : "bg-[#F2F2F0] text-[#555555] ring-1 ring-white",
            size === "xs" ? "h-4 text-[9px]" : size === "sm" ? "h-5 text-[10px]" : "h-6 text-[10px]"
          )}
        >
          +{extraCount}
        </span>
      )}
    </div>
  );
}
