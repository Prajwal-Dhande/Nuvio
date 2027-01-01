"use client";

import { useEffect, useState } from "react";
import { LandingNavbar } from "./LandingNavbar";
import { LandingHero } from "./LandingHero";
import { DashboardPreview } from "./DashboardPreview";
import { LandingPlans } from "./LandingPlans";
import { LandingFAQ } from "./LandingFAQ";
import { LandingFooter } from "./LandingFooter";
import { cn } from "@/lib/utils";

export function LandingPageShell() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("nuvio-landing-theme");
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem("nuvio-landing-theme", next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  return (
    <main
      className={cn(
        "min-h-screen transition-colors duration-200",
        theme === "dark"
          ? "bg-[#191919] text-[#EBEBEB]"
          : "bg-[#FFFFFF] text-[#111111]"
      )}
    >
      <LandingNavbar theme={theme} onToggleTheme={toggleTheme} />
      <LandingHero theme={theme} />
      <DashboardPreview theme={theme} />
      <LandingPlans theme={theme} />
      <LandingFAQ theme={theme} />
      <LandingFooter theme={theme} />
    </main>
  );
}
