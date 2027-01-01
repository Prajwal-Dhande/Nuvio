"use client";

import { Sparkles } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export function FreeAdBanner() {
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);

  if (userPlan !== "free") return null;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#202020] px-3 py-1.5 text-[11.5px] sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 rounded border border-white/10 bg-[#2A2A2A] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#9B9A97]">
          Ad
        </span>
        <span className="truncate text-[#9B9A97]">
          Sponsored: Monitor uptime &amp; API latency with CloudPulse — free for teams under 10.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setUpgradeModalOpen(true)}
        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#2383E2] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
      >
        <Sparkles className="h-3 w-3" />
        Remove ads
      </button>
    </div>
  );
}
