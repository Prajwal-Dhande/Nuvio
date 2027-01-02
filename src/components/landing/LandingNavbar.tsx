"use client";

import Link from "next/link";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Product", href: "#preview" },
  { label: "Features", href: "#preview" },
  { label: "Enterprise", href: "#footer" },
  { label: "Pricing", href: "#pricing" },
];

export function LandingNavbar({
  theme,
  onToggleTheme,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const isDark = theme === "dark";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full backdrop-blur-sm border-b transition-colors",
        isDark
          ? "bg-[#191919]/95 border-white/[0.08]"
          : "bg-[#FFFFFF]/95 border-[#E6E6E4]"
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={cn(
                "text-[13px] font-medium transition-colors",
                isDark
                  ? "text-[#D4D4D4] hover:text-white"
                  : "text-[#111111] hover:text-[#6B6B6B]"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Centered bespoke Nuvio logo mark + wordmark */}
        <Link
          href="/"
          aria-label="Nuvio Home"
          className={cn(
            "md:absolute md:left-1/2 md:-translate-x-1/2 transition-colors",
            isDark ? "text-[#EBEBEB]" : "text-[#111111]"
          )}
        >
          <NuvioLogo size={26} showWordmark />
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <InstallAppButton variant="pill" theme={theme} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <Link
            href="/login"
            className={cn(
              "hidden md:inline-block text-[13px] font-medium transition-colors",
              isDark
                ? "text-[#D4D4D4] hover:text-white"
                : "text-[#111111] hover:text-[#6B6B6B]"
            )}
          >
            Log in
          </Link>
          <Link
            href="/login"
            className={cn(
              "inline-flex h-8 items-center justify-center rounded-full px-3 sm:px-4 text-[12px] sm:text-[12.5px] font-medium transition-colors whitespace-nowrap touch-manipulation",
              isDark
                ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
            )}
          >
            <span className="hidden sm:inline">Get started free</span>
            <span className="sm:hidden">Start free</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
