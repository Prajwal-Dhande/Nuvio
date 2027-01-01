"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  Link2,
  Mail,
  MoreHorizontal,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
  SquarePen,
  Star,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TEAM_MEMBERS = [
  { name: "Jane Miller", initials: "JM", color: "#4F46E5", online: true },
  { name: "Elena Rostova", initials: "ER", color: "#0D9488", online: true },
  { name: "Chris Anderson", initials: "CA", color: "#D97706", online: false },
];

const DOCUMENT_ROWS = [
  {
    name: "Q4 Dashboard",
    project: "Marketing",
    projectLight: "bg-[#F3E8FF] text-[#7E22CE]",
    projectDark: "bg-[#2D243B] text-[#A78BFA]",
    status: "Active",
    statusLight: "bg-[#E0F2FE] text-[#0369A1]",
    statusDark: "bg-[#1D2D3E] text-[#529CCA]",
  },
  {
    name: "Scaling your ambitions",
    project: "Product",
    projectLight: "bg-[#FCE7F3] text-[#BE185D]",
    projectDark: "bg-[#3D2222] text-[#E06C65]",
    status: "Scaling",
    statusLight: "bg-[#EEF2FF] text-[#4338CA]",
    statusDark: "bg-[#1D2D3E] text-[#7FB8E6]",
  },
];

const DATA_CARDS = [
  {
    status: "Launch Ready",
    toneLight: "bg-[#DCFCE7] text-[#15803D]",
    toneDark: "bg-[#1C3829] text-[#4DAB78]",
    date: "Mar 25, 2026",
    timeline: "On Track",
  },
  {
    status: "Beta Rollout",
    toneLight: "bg-[#DCFCE7] text-[#15803D]",
    toneDark: "bg-[#1C3829] text-[#4DAB78]",
    date: "Jun 14, 2026",
    timeline: "In Progress",
  },
];

export function DashboardPreview({ theme = "light" }: { theme?: "light" | "dark" }) {
  const [starred, setStarred] = useState(false);
  const isDark = theme === "dark";

  return (
    <div id="preview" className="mx-auto mt-10 w-full max-w-[1040px] px-4 sm:px-6 pb-16">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border px-5 pt-7 sm:px-14 sm:pt-10 shadow-[0_24px_60px_-28px_rgba(17,24,39,0.22)]",
          isDark ? "border-white/10" : "border-[#DCE6F0]"
        )}
        style={{
          backgroundImage: isDark
            ? "linear-gradient(135deg, #1E293B 0%, #243554 52%, #1A2334 100%)"
            : "url('/images/sky-backdrop.jpg'), linear-gradient(180deg, #5BA8DF 0%, #8CC5EC 55%, #C9E2F5 100%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* macOS-framed window */}
        <div
          className={cn(
            "mx-auto overflow-hidden rounded-t-xl border border-b-0 shadow-[0_18px_48px_-12px_rgba(15,23,42,0.3)]",
            isDark ? "border-white/10 bg-[#191919]" : "border-black/10 bg-white"
          )}
        >
          {/* Window chrome */}
          <div
            className={cn(
              "flex h-9 items-center justify-between border-b px-3.5",
              isDark
                ? "border-white/[0.08] bg-[#202020] text-[#9B9A97]"
                : "border-[#E6E6E4] bg-[#FAFAFA] text-[#6B6B6B]"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </div>
              <PanelLeft className="h-3.5 w-3.5 hidden sm:block" />
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <Mail className="h-3.5 w-3.5 hidden md:block opacity-60" />
              <SquarePen className="h-3.5 w-3.5 hidden md:block opacity-60" />
              <ChevronLeft className="h-3.5 w-3.5 hidden sm:block opacity-60" />
              <ChevronRight className="h-3.5 w-3.5 hidden sm:block opacity-60" />
              <div
                className={cn(
                  "flex h-6 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-medium",
                  isDark
                    ? "border-white/10 bg-[#2A2A2A] text-[#EBEBEB]"
                    : "border-[#E6E6E4] bg-white text-[#111111]"
                )}
              >
                <BarChart3 className="h-3 w-3 opacity-70" />
                <span>Q4 Dashboard</span>
              </div>
              <Plus className="h-3.5 w-3.5 opacity-70" />
            </div>

            <div className="w-8 hidden sm:block" />
          </div>

          {/* App body */}
          <div
            className={cn(
              "grid grid-cols-1 md:grid-cols-[190px_1fr]",
              isDark ? "bg-[#191919] text-[#EBEBEB]" : "bg-white text-[#111111]"
            )}
          >
            {/* Mini sidebar */}
            <aside
              className={cn(
                "hidden md:flex flex-col justify-between border-r p-3",
                isDark
                  ? "border-white/[0.08] bg-[#202020]"
                  : "border-[#E6E6E4] bg-[#F7F7F5]"
              )}
            >
              <div className="space-y-2.5">
                <Link
                  href="/workspace"
                  className={cn(
                    "flex h-7 items-center gap-2 rounded-md border px-2 text-[11px] transition-colors",
                    isDark
                      ? "border-white/[0.08] bg-[#191919] text-[#9B9A97] hover:text-[#EBEBEB]"
                      : "border-[#E6E6E4] bg-white text-[#6B6B6B] hover:text-[#111111]"
                  )}
                >
                  <Search className="h-3 w-3" />
                  Search or ask
                </Link>
                <div
                  className={cn(
                    "flex items-center justify-between px-1.5 py-1 text-[11.5px] font-medium rounded",
                    isDark ? "bg-[#2F2F2F] text-[#EBEBEB]" : "bg-[#ECECE9] text-[#111111]"
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <Home className="h-3 w-3 opacity-70" />
                    Home
                  </span>
                  <span className="flex items-center gap-1.5 opacity-60">
                    <Sparkles className="h-2.5 w-2.5" />
                    <Calendar className="h-2.5 w-2.5" />
                  </span>
                </div>

                <div className="pt-2 space-y-1">
                  <p className="px-1.5 text-[10px] font-medium text-[#8C8C8C]">Documents</p>
                  <Link
                    href="/workspace"
                    className={cn(
                      "flex items-center gap-1.5 rounded px-1.5 py-1 text-[11px] font-medium",
                      isDark
                        ? "bg-[#2A2A2A] text-[#EBEBEB]"
                        : "bg-[#EAEAEC]/60 text-[#111111] hover:bg-[#EAEAEC]"
                    )}
                  >
                    <BarChart3 className="h-3 w-3 text-[#6366F1]" />
                    Q4 Dashboard
                  </Link>
                  <Link
                    href="/workspace"
                    className={cn(
                      "flex items-center gap-1.5 rounded px-1.5 py-1 text-[11px]",
                      isDark
                        ? "text-[#9B9A97] hover:bg-[#2A2A2A]"
                        : "text-[#6B6B6B] hover:bg-[#ECECE9]"
                    )}
                  >
                    <TrendingUp className="h-3 w-3 opacity-75" />
                    Scaling your ambitions
                  </Link>
                </div>
              </div>

              <Link
                href="/workspace"
                className={cn(
                  "mt-10 flex items-center justify-between rounded-md border px-2 py-1.5 text-[10.5px] font-medium",
                  isDark
                    ? "border-white/[0.08] bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                    : "border-[#E6E6E4] bg-white text-[#444444] hover:border-[#D4D4D1]"
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3 w-3 text-[#E06C65]" />
                  Upcoming meetings
                </span>
                <ChevronRight className="h-3 w-3 opacity-60" />
              </Link>
            </aside>

            {/* Preview content */}
            <div className="p-4 sm:p-5">
              {/* Sub-header */}
              <div
                className={cn(
                  "flex items-center justify-between pb-4 border-b",
                  isDark ? "border-white/[0.08]" : "border-[#F0F0EE]"
                )}
              >
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium">
                  <BarChart3 className="h-3.5 w-3.5 text-[#6366F1]" />
                  Q4 Dashboard
                </div>
                <div
                  className={cn(
                    "flex items-center gap-2.5 text-[11px]",
                    isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                  )}
                >
                  <div className="hidden sm:flex items-center -space-x-1.5">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#4F46E5] text-[9px] font-semibold text-white ring-1 ring-white/80">
                      JM
                    </span>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0D9488] text-[9px] font-semibold text-white ring-1 ring-white/80">
                      ER
                    </span>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D97706] text-[9px] font-semibold text-white ring-1 ring-white/80">
                      CA
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 items-center justify-center rounded-full px-1.5 text-[9px] font-medium ring-1 ring-white/80",
                        isDark ? "bg-[#2F2F2F] text-[#EBEBEB]" : "bg-[#F2F2F0] text-[#555555]"
                      )}
                    >
                      +200
                    </span>
                  </div>
                  <Link href="/workspace" className="font-medium hover:underline">
                    Share
                  </Link>
                  <Link2 className="h-3.5 w-3.5" />
                  <button
                    type="button"
                    aria-label="Star preview"
                    onClick={() => setStarred((s) => !s)}
                  >
                    <Star
                      className={
                        starred ? "h-3.5 w-3.5 fill-amber-400 text-amber-400" : "h-3.5 w-3.5"
                      }
                    />
                  </button>
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </div>
              </div>

              <h3 className="mt-4 text-[22px] font-bold tracking-tight">Q4 Dashboard</h3>

              {/* 3 metric cards */}
              <div className="mt-3.5 grid grid-cols-1 gap-3 lg:grid-cols-3">
                <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-[#6355D8] to-[#865AD6] p-3.5 text-white">
                  <div className="flex items-start gap-5">
                    <div>
                      <p className="text-[10px] text-white/80">Active Users</p>
                      <p className="text-[17px] font-bold tracking-tight leading-tight">28.3K</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/80">Retention</p>
                      <p className="text-[17px] font-bold tracking-tight leading-tight">95%</p>
                    </div>
                  </div>
                  <svg viewBox="0 0 220 52" className="mt-2.5 h-11 w-full" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="landingArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 44 C28 40, 42 26, 70 32 C98 38, 120 18, 152 24 C178 28, 198 12, 220 8 L220 52 L0 52 Z"
                      fill="url(#landingArea)"
                    />
                    <path
                      d="M0 44 C28 40, 42 26, 70 32 C98 38, 120 18, 152 24 C178 28, 198 12, 220 8"
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Progress card */}
                <div
                  className={cn(
                    "flex flex-col justify-between rounded-lg border p-3.5",
                    isDark ? "border-white/[0.08] bg-[#242424]" : "border-[#E6E6E4] bg-white"
                  )}
                >
                  <div>
                    <p className="text-[11px] font-medium">Progress</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          isDark ? "bg-[#1C3829] text-[#4DAB78]" : "bg-[#E6F4EC] text-[#1E7E4E]"
                        )}
                      >
                        ↗ 80%
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                          isDark ? "bg-[#2F2F2F] text-[#9B9A97]" : "bg-[#F3F4F6] text-[#4B5563]"
                        )}
                      >
                        ↑ Completed
                      </span>
                    </div>
                  </div>
                  <svg viewBox="0 0 200 44" className="mt-3 h-9 w-full" preserveAspectRatio="none">
                    <path
                      d="M4 36 C36 33, 55 24, 86 27 C118 30, 142 16, 196 10"
                      fill="none"
                      stroke="#34A874"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Collaborative team card */}
                <div
                  className={cn(
                    "rounded-lg border p-3.5",
                    isDark ? "border-white/[0.08] bg-[#242424]" : "border-[#E6E6E4] bg-white"
                  )}
                >
                  <p className="text-[11px] font-medium">Collaborative team</p>
                  <div className="mt-2.5 space-y-2">
                    {TEAM_MEMBERS.map((member) => (
                      <div key={member.name} className="flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-2">
                          <span
                            style={{ backgroundColor: member.color }}
                            className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full text-[8.5px] font-semibold text-white"
                          >
                            {member.initials}
                          </span>
                          {member.name}
                        </span>
                        <span
                          className={
                            member.online
                              ? "h-1.5 w-1.5 rounded-full bg-[#22C55E]"
                              : "h-1.5 w-1.5 rounded-full bg-[#D1D5DB]"
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Lower 2-column compact tables */}
              <div
                className={cn(
                  "mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 border-t pt-3.5",
                  isDark ? "border-white/[0.08]" : "border-[#F0F0EE]"
                )}
              >
                <div>
                  <p className="text-[11px] font-semibold">Documents</p>
                  <div className="mt-2 space-y-1.5 text-[10.5px]">
                    <div
                      className={cn(
                        "grid grid-cols-[1.4fr_0.9fr_0.8fr] pb-1 border-b",
                        isDark ? "border-white/[0.06] text-[#6E6E6E]" : "border-[#F0F0EE] text-[#8C8C8C]"
                      )}
                    >
                      <span>Name</span>
                      <span>Project</span>
                      <span>Status</span>
                    </div>
                    {DOCUMENT_ROWS.map((row) => (
                      <div
                        key={row.name}
                        className="grid grid-cols-[1.4fr_0.9fr_0.8fr] items-center py-1"
                      >
                        <span className="flex items-center gap-1.5 truncate pr-1 font-medium">
                          <FileText className="h-3 w-3 shrink-0 opacity-60" />
                          <span className="truncate">{row.name}</span>
                        </span>
                        <span>
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 text-[9.5px] font-medium",
                              isDark ? row.projectDark : row.projectLight
                            )}
                          >
                            {row.project}
                          </span>
                        </span>
                        <span>
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 text-[9.5px] font-medium",
                              isDark ? row.statusDark : row.statusLight
                            )}
                          >
                            {row.status}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold">Data Cards</p>
                  <div className="mt-2 space-y-1.5 text-[10.5px]">
                    <div
                      className={cn(
                        "grid grid-cols-3 pb-1 border-b",
                        isDark ? "border-white/[0.06] text-[#6E6E6E]" : "border-[#F0F0EE] text-[#8C8C8C]"
                      )}
                    >
                      <span>Project Status</span>
                      <span>Target Date</span>
                      <span>Timeline</span>
                    </div>
                    {DATA_CARDS.map((card) => (
                      <div key={card.date} className="grid grid-cols-3 items-center py-1">
                        <span>
                          <span
                            className={cn(
                              "inline-block rounded px-1.5 py-0.5 text-[9.5px] font-medium",
                              isDark ? card.toneDark : card.toneLight
                            )}
                          >
                            {card.status}
                          </span>
                        </span>
                        <span className="opacity-70">{card.date}</span>
                        <span className="font-medium">{card.timeline}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
