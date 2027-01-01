"use client";

import { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoRequestModal({
  open,
  onClose,
  theme = "light",
}: {
  open: boolean;
  onClose: () => void;
  theme?: "light" | "dark";
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [teamSize, setTeamSize] = useState("11–50 people");
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const isDark = theme === "dark";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className={cn(
          "relative w-full max-w-md rounded-xl border p-6 shadow-xl",
          isDark
            ? "border-white/10 bg-[#242424] text-[#EBEBEB]"
            : "border-[#E6E6E4] bg-white text-[#111111]"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className={cn(
            "absolute right-4 top-4 rounded p-1",
            isDark
              ? "text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              : "text-[#6B6B6B] hover:bg-[#F7F7F5] hover:text-[#111111]"
          )}
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-9 w-9 text-[#16A34A]" />
            <h3 className="text-lg font-semibold tracking-tight">
              Demo request received
            </h3>
            <p className={cn("text-sm", isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]")}>
              We&apos;ve logged a Nuvio walkthrough request for{" "}
              <span className="font-medium">{email}</span>. You can explore the interactive workspace right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className={cn(
                "mt-2 inline-flex h-9 items-center justify-center rounded-full px-5 text-sm font-medium",
                isDark ? "bg-[#EBEBEB] text-[#111111]" : "bg-[#111111] text-white"
              )}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-lg font-semibold tracking-tight">
              Request a demo
            </h3>
            <p className={cn("mt-1 text-sm", isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]")}>
              See how teams combine docs, projects, meetings, and Nuvio AI inside one workspace.
            </p>
            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className={cn(
                    "h-9 w-full rounded-md border px-3 text-sm outline-none",
                    isDark
                      ? "border-white/10 bg-[#191919] text-[#EBEBEB] focus:border-[#2383E2]"
                      : "border-[#E6E6E4] bg-white text-[#111111] focus:border-[#111111]"
                  )}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Work email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className={cn(
                    "h-9 w-full rounded-md border px-3 text-sm outline-none",
                    isDark
                      ? "border-white/10 bg-[#191919] text-[#EBEBEB] focus:border-[#2383E2]"
                      : "border-[#E6E6E4] bg-white text-[#111111] focus:border-[#111111]"
                  )}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Team size</label>
                <select
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  className={cn(
                    "h-9 w-full rounded-md border px-3 text-sm outline-none",
                    isDark
                      ? "border-white/10 bg-[#191919] text-[#EBEBEB] focus:border-[#2383E2]"
                      : "border-[#E6E6E4] bg-white text-[#111111] focus:border-[#111111]"
                  )}
                >
                  <option>1–10 people</option>
                  <option>11–50 people</option>
                  <option>51–250 people</option>
                  <option>250+ people</option>
                </select>
              </div>
              <button
                type="submit"
                className={cn(
                  "mt-1 h-9 w-full rounded-full text-sm font-medium transition-colors",
                  isDark
                    ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                    : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                )}
              >
                Schedule walkthrough
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
