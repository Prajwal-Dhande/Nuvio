"use client";

import { useState } from "react";
import Link from "next/link";
import { DemoRequestModal } from "./DemoRequestModal";
import { cn } from "@/lib/utils";

export function LandingHero({ theme }: { theme: "light" | "dark" }) {
  const [demoOpen, setDemoOpen] = useState(false);
  const isDark = theme === "dark";

  return (
    <section className="pt-12 sm:pt-20 text-center px-4 sm:px-6">
      <div className="mx-auto max-w-[780px]">
        <h1
          className={cn(
            "text-[34px] sm:text-[52px] md:text-[62px] font-bold tracking-[-0.035em] leading-[1.08]",
            isDark ? "text-[#EBEBEB]" : "text-[#111111]"
          )}
        >
          One workspace for
          <br />
          your team and AI.
        </h1>
        <p
          className={cn(
            "mt-4 sm:mt-5 text-[14.5px] sm:text-[17px] leading-relaxed font-normal",
            isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
          )}
        >
          Nuvio turns your team&apos;s knowledge into the context your AI is missing.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-full px-6 text-[13.5px] font-medium transition-colors",
              isDark
                ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
            )}
          >
            Get started free
          </Link>
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-full border px-6 text-[13.5px] font-medium transition-colors",
              isDark
                ? "border-white/10 bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111] hover:bg-[#ECECE9]"
            )}
          >
            Request a demo
          </button>
        </div>
      </div>

      <DemoRequestModal open={demoOpen} onClose={() => setDemoOpen(false)} theme={theme} />
    </section>
  );
}
