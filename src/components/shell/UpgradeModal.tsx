"use client";

import { Check, Sparkles, X } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

const FREE_ITEMS = [
  "Personal & team task management",
  "Kanban, List, Table & Calendar views",
  "Subtasks, recurring tasks & file attachments",
  "Task-specific text group chat",
  "Notes, docs & universal search",
  "Includes subtle bottom banner ads",
];

const PRO_ITEMS = [
  "Ad-free workspace experience",
  "Voice notes inside task conversations",
  "WhatsApp automation & reminders",
  "AI task generation & chat summaries",
  "Deadline risk prediction & smart workload",
  "Advanced workflows & automation rules",
];

export function UpgradeModal() {
  const open = useWorkspaceStore((s) => s.upgradeModalOpen);
  const setOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const setUserPlan = useWorkspaceStore((s) => s.setUserPlan);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl border border-white/10 bg-[#242424] p-6 text-[#EBEBEB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close upgrade modal"
          className="absolute right-4 top-4 rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="text-[20px] font-bold tracking-tight">
          Choose your Nuvio plan
        </h3>
        <p className="mt-1 text-[12.5px] text-[#9B9A97]">
          Switch plans instantly in this workspace demo to preview Free ads vs. Premium unlocked tools.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Free */}
          <div
            className={cn(
              "rounded-xl border p-4 flex flex-col justify-between",
              userPlan === "free"
                ? "border-[#2383E2] bg-[#1D2D3E]/25"
                : "border-white/10 bg-[#191919]"
            )}
          >
            <div>
              <p className="text-[14px] font-semibold">Free Plan</p>
              <p className="mt-1 text-[24px] font-bold">
                ₹0{" "}
                <span className="text-[12px] font-normal text-[#9B9A97]">
                  / seat / mo
                </span>
              </p>
              <ul className="mt-4 space-y-2 text-[12px] text-[#C8C7C4]">
                {FREE_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9B9A97]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setUserPlan("free");
                setOpen(false);
              }}
              className="mt-5 h-9 w-full rounded-md border border-white/10 bg-[#2A2A2A] text-[12.5px] font-medium text-[#EBEBEB] hover:bg-[#353535]"
            >
              {userPlan === "free" ? "Current plan" : "Switch to Free"}
            </button>
          </div>

          {/* Premium */}
          <div
            className={cn(
              "rounded-xl border p-4 flex flex-col justify-between",
              userPlan === "premium"
                ? "border-[#2383E2] bg-[#1D2D3E]/35"
                : "border-[#2383E2]/60 bg-[#191919]"
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[14px] font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-[#529CCA]" />
                  Premium Plan
                </p>
                <span className="rounded-full bg-[#1D2D3E] px-2 py-0.5 text-[10px] font-semibold text-[#529CCA]">
                  Best value
                </span>
              </div>
              <p className="mt-1 text-[24px] font-bold">
                ₹799{" "}
                <span className="text-[12px] font-normal text-[#9B9A97]">
                  / seat / mo
                </span>
              </p>
              <ul className="mt-4 space-y-2 text-[12px] text-[#EBEBEB]">
                {PRO_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4DAB78]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setUserPlan("premium");
                setOpen(false);
              }}
              className="mt-5 h-9 w-full rounded-md bg-[#2383E2] text-[12.5px] font-medium text-white hover:bg-[#1B72C7]"
            >
              {userPlan === "premium" ? "Current plan" : "Activate Premium (Demo)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
