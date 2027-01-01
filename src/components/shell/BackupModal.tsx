"use client";

import { useRef } from "react";
import { Download, HardDrive, Upload, X } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export function BackupModal() {
  const open = useWorkspaceStore((s) => s.backupModalOpen);
  const setOpen = useWorkspaceStore((s) => s.setBackupModalOpen);
  const pushToast = useWorkspaceStore((s) => s.pushToast);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  function handleExport() {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("nuvio-workspace-v1") ?? "{}";
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `nuvio-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Workspace backup downloaded");
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "");
        JSON.parse(text); // Validate JSON
        window.localStorage.setItem("nuvio-workspace-v1", text);
        window.location.reload();
      } catch {
        pushToast("Invalid backup JSON file");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-md rounded-xl border border-white/10 bg-[#242424] p-5 text-[#EBEBEB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D2D3E] text-[#529CCA]">
          <HardDrive className="h-4 w-4" />
        </div>
        <h3 className="text-[16px] font-semibold tracking-tight">
          Save &amp; back up your workspace
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#9B9A97]">
          Nuvio currently stores your pages, tasks, habits, goals, and notes locally in this browser. Export a snapshot anytime or restore it on another device.
        </p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#2383E2] text-[12.5px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download JSON backup
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-[#191919] text-[12.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] transition-colors"
          >
            <Upload className="h-3.5 w-3.5 text-[#9B9A97]" />
            Restore from backup file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>

        <p className="mt-4 text-[11px] leading-snug text-[#6E6E6E]">
          Tip: Connect Supabase or a cloud auth backend later to enable automatic cross-device sync and real user accounts.
        </p>
      </div>
    </div>
  );
}
