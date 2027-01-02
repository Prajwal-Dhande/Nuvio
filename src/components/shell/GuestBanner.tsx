"use client";

import { ShieldCheck, X } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export function GuestBanner() {
  const dismissed = useWorkspaceStore((s) => s.guestBannerDismissed);
  const supabaseStatus = useWorkspaceStore((s) => s.supabaseStatus);
  const dismissGuestBanner = useWorkspaceStore((s) => s.dismissGuestBanner);
  const setBackupModalOpen = useWorkspaceStore((s) => s.setBackupModalOpen);

  if (dismissed || supabaseStatus === "synced" || supabaseStatus === "connecting") {
    return null;
  }

  const isError = supabaseStatus === "error";

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#1D2D3E] px-3 py-1.5 text-[11.5px] text-[#7FB8E6] sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          {isError ? (
            <>
              <strong className="font-semibold">Cloud sync issue</strong> — check Supabase env vars; changes are saved locally.
            </>
          ) : (
            <>
              <strong className="font-semibold">Guest mode</strong> — your data is stored locally on this device.
            </>
          )}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setBackupModalOpen(true)}
          className="rounded-md bg-[#2383E2] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1B72C7] transition-colors whitespace-nowrap"
        >
          Save my progress
        </button>
        <button
          type="button"
          onClick={dismissGuestBanner}
          aria-label="Dismiss banner"
          className="rounded p-1 hover:bg-black/15 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
