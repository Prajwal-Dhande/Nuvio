"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type CellValue =
  | { type: "check" }
  | { type: "dash" }
  | { type: "text"; primary: string; secondary?: string; tone?: "muted" | "ad" | "accent" };

interface FeatureRow {
  label: string;
  tooltip: string;
  free: CellValue;
  premium: CellValue;
}

interface FeatureSection {
  title: string;
  rows: FeatureRow[];
}

const PLANS = [
  {
    id: "free",
    name: "Free",
    badge: "Ad-supported",
    monthlyPrice: "₹0",
    annualPrice: "₹0",
    unit: "per seat/month",
    description: "Core task management, workspaces, docs, and text chat with subtle bottom ads.",
    ctaLabel: "Start free",
    href: "/login",
    highlighted: false,
  },
  {
    id: "premium",
    name: "Premium",
    badge: "Ad-free",
    monthlyPrice: "₹999",
    annualPrice: "₹799",
    unit: "per seat/month",
    description: "Ad-free experience with voice notes, WhatsApp automation, Nuvio AI, and reports.",
    ctaLabel: "Get Premium",
    href: "/login",
    highlighted: true,
  },
];

const FEATURE_SECTIONS: FeatureSection[] = [
  {
    title: "Core Workspace",
    rows: [
      {
        label: "Task & project management",
        tooltip: "Create tasks, set priorities, assign 1–5 members, manage deadlines, and track subtasks.",
        free: { type: "text", primary: "Basic" },
        premium: { type: "text", primary: "Full + custom fields" },
      },
      {
        label: "Personal & team workspaces",
        tooltip: "Organize private pages alongside shared teamspaces for Engineering, Design, and ops.",
        free: { type: "check" },
        premium: { type: "check" },
      },
      {
        label: "Views (Kanban, List, Table, Calendar)",
        tooltip: "Switch between Kanban boards, lists, structured tables, and calendar timelines.",
        free: { type: "check" },
        premium: { type: "check" },
      },
      {
        label: "Notes & documentation",
        tooltip: "Write rich pages using slash (/) commands, checklists, callouts, and code blocks.",
        free: { type: "check" },
        premium: { type: "check" },
      },
      {
        label: "Dashboard & notifications",
        tooltip: "Stay updated on mentions, upcoming deadlines, and active team assignments.",
        free: { type: "text", primary: "Basic" },
        premium: { type: "text", primary: "Advanced + smart alerts" },
      },
      {
        label: "File storage",
        tooltip: "Total storage included for sharing attachments and files across tasks and pages.",
        free: { type: "text", primary: "512 MB" },
        premium: { type: "text", primary: "100 GB", secondary: "+ 10 GB / added seat" },
      },
    ],
  },
  {
    title: "Collaboration & Ads",
    rows: [
      {
        label: "Advertising experience",
        tooltip: "Free workspaces display a subtle sponsored bottom banner. Premium removes all ads.",
        free: { type: "text", primary: "Bottom banner ads", tone: "ad" },
        premium: { type: "text", primary: "Ad-free experience", tone: "accent" },
      },
      {
        label: "Task-specific group chat",
        tooltip: "Every assigned task automatically opens a dedicated group chat room for its members.",
        free: { type: "text", primary: "Text chat" },
        premium: { type: "text", primary: "Text + voice notes" },
      },
      {
        label: "Voice notes in conversations",
        tooltip: "Record and play async voice updates directly inside task group chats.",
        free: { type: "dash" },
        premium: { type: "check" },
      },
      {
        label: "WhatsApp automation",
        tooltip: "Automatically send task assignments, deadline reminders, and status updates on WhatsApp.",
        free: { type: "dash" },
        premium: { type: "text", primary: "Assignments, reminders & updates" },
      },
    ],
  },
  {
    title: "Nuvio AI, Analytics & Automation",
    rows: [
      {
        label: "AI-powered task assistance",
        tooltip: "Generate tasks, prioritize backlogs, summarize group chats, and get workspace answers.",
        free: { type: "dash" },
        premium: { type: "text", primary: "Task gen, priorities & summaries" },
      },
      {
        label: "Analytics & reports",
        tooltip: "Monitor completion velocity, workload balance, and deadline risk predictions.",
        free: { type: "text", primary: "Basic" },
        premium: { type: "text", primary: "Advanced + deadline risk" },
      },
      {
        label: "Automation & workflows",
        tooltip: "Automate recurring tasks, assignments, status transitions, and team escalations.",
        free: { type: "dash" },
        premium: { type: "check" },
      },
      {
        label: "Workspace customization",
        tooltip: "Customize views, branding, layouts, and admin oversight permissions.",
        free: { type: "text", primary: "Standard" },
        premium: { type: "text", primary: "Advanced customization" },
      },
    ],
  },
];

function PlanCell({ value, isDark }: { value: CellValue; isDark: boolean }) {
  if (value.type === "dash") {
    return (
      <Minus
        className={cn(
          "h-4 w-4 stroke-[2]",
          isDark ? "text-[#525252]" : "text-[#C4C4BF]"
        )}
        aria-label="Not included"
      />
    );
  }
  if (value.type === "check") {
    return (
      <Check
        className={cn(
          "h-4 w-4 stroke-[2.2]",
          isDark ? "text-[#4DAB78]" : "text-[#1E7E4E]"
        )}
        aria-label="Included"
      />
    );
  }

  return (
    <div>
      {value.tone === "ad" ? (
        <span
          className={cn(
            "inline-flex items-center rounded px-2 py-0.5 text-[12px] font-medium",
            isDark
              ? "bg-[#3B2E1E] text-[#D99B43]"
              : "bg-[#FEF3E2] text-[#A16207]"
          )}
        >
          {value.primary}
        </span>
      ) : value.tone === "accent" ? (
        <span
          className={cn(
            "inline-flex items-center rounded px-2 py-0.5 text-[12px] font-medium",
            isDark
              ? "bg-[#1C3829] text-[#4DAB78]"
              : "bg-[#E6F4EC] text-[#1E7E4E]"
          )}
        >
          {value.primary}
        </span>
      ) : (
        <p
          className={cn(
            "text-[13.5px] leading-snug",
            isDark ? "text-[#D4D4D4]" : "text-[#111111]"
          )}
        >
          {value.primary}
        </p>
      )}
      {value.secondary && (
        <p
          className={cn(
            "mt-0.5 text-[12px]",
            isDark ? "text-[#6E6E6E]" : "text-[#6B6B6B]"
          )}
        >
          {value.secondary}
        </p>
      )}
    </div>
  );
}

export function LandingPlans({ theme }: { theme: "light" | "dark" }) {
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");
  const [hoveredTip, setHoveredTip] = useState<string | null>(null);

  const isDark = theme === "dark";

  return (
    <section
      id="pricing"
      className={cn(
        "mx-auto w-full max-w-[1100px] px-4 sm:px-6 pt-14 pb-8 sm:pt-24 sm:pb-12 transition-colors",
        isDark ? "text-[#EBEBEB]" : "text-[#111111]"
      )}
    >
      {/* Header row with Annual/Monthly billing toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-[600px]">
          <h2 className="text-[28px] sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.12]">
            Plans and features
          </h2>
          <p
            className={cn(
              "mt-2.5 text-[14px] sm:text-[15px] leading-relaxed",
              isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
            )}
          >
            Start free with ad-supported essentials, or upgrade to Premium for an ad-free workspace with voice notes, WhatsApp automation, and Nuvio AI.
          </p>
        </div>

        <div
          className={cn(
            "inline-flex w-fit shrink-0 items-center rounded-full border p-0.5 text-[12px] font-medium",
            isDark
              ? "border-white/10 bg-[#202020]"
              : "border-[#E6E6E4] bg-[#F7F7F5]"
          )}
        >
          <button
            type="button"
            onClick={() => setBilling("annual")}
            className={cn(
              "rounded-full px-3.5 py-1.5 transition-colors",
              billing === "annual"
                ? isDark
                  ? "bg-[#EBEBEB] text-[#111111]"
                  : "bg-[#111111] text-white"
                : isDark
                ? "text-[#9B9A97] hover:text-[#EBEBEB]"
                : "text-[#6B6B6B] hover:text-[#111111]"
            )}
          >
            Annual (save 20%)
          </button>
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "rounded-full px-3.5 py-1.5 transition-colors",
              billing === "monthly"
                ? isDark
                  ? "bg-[#EBEBEB] text-[#111111]"
                  : "bg-[#111111] text-white"
                : isDark
                ? "text-[#9B9A97] hover:text-[#EBEBEB]"
                : "text-[#6B6B6B] hover:text-[#111111]"
            )}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Mobile stacked plan cards (zero horizontal scroll) */}
      <div className="mt-8 space-y-4 md:hidden">
        {PLANS.map((plan) => {
          const priceText =
            billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
          const mobileRows = FEATURE_SECTIONS.flatMap((section) =>
            section.rows.map((row) => ({
              label: row.label,
              value: plan.id === "free" ? row.free : row.premium,
            }))
          );

          return (
            <div
              key={`mobile-${plan.id}`}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                plan.highlighted
                  ? isDark
                    ? "border-[#2383E2]/60 bg-[#1D2D3E]/25"
                    : "border-[#2383E2]/50 bg-[#F4F9FE]"
                  : isDark
                  ? "border-white/[0.08] bg-[#202020]"
                  : "border-[#E6E6E4] bg-[#FAFAFA]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[16px] font-bold tracking-[-0.01em]">
                  {plan.name}
                </p>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    plan.highlighted
                      ? isDark
                        ? "bg-[#1C3829] text-[#4DAB78]"
                        : "bg-[#E6F4EC] text-[#1E7E4E]"
                      : isDark
                      ? "bg-[#3B2E1E] text-[#D99B43]"
                      : "bg-[#FEF3E2] text-[#A16207]"
                  )}
                >
                  {plan.badge}
                </span>
              </div>

              <p className="mt-2 flex items-baseline gap-1.5">
                <span className="text-[26px] font-bold tracking-tight">
                  {priceText}
                </span>
                <span
                  className={cn(
                    "text-[12px]",
                    isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                  )}
                >
                  {plan.unit}
                </span>
              </p>

              <p
                className={cn(
                  "mt-1.5 text-[13px] leading-relaxed",
                  isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                )}
              >
                {plan.description}
              </p>

              <Link
                href={plan.href}
                className={cn(
                  "mt-4 inline-flex h-10 w-full items-center justify-center rounded-full text-[13px] font-semibold transition-colors",
                  plan.highlighted
                    ? "bg-[#2383E2] text-white hover:bg-[#1B72C7]"
                    : isDark
                    ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                    : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                )}
              >
                {plan.ctaLabel}
              </Link>

              <div
                className={cn(
                  "mt-4 divide-y border-t text-[12.5px]",
                  isDark
                    ? "divide-white/[0.06] border-white/[0.08]"
                    : "divide-[#ECECE9] border-[#E6E6E4]"
                )}
              >
                {mobileRows.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <span
                      className={cn(
                        "leading-snug",
                        isDark ? "text-[#C8C7C4]" : "text-[#374151]"
                      )}
                    >
                      {item.label}
                    </span>
                    <div className="shrink-0 text-right">
                      {item.value.type === "check" ? (
                        <Check
                          className={cn(
                            "ml-auto h-4 w-4 stroke-[2.2]",
                            isDark ? "text-[#4DAB78]" : "text-[#1E7E4E]"
                          )}
                        />
                      ) : item.value.type === "dash" ? (
                        <Minus
                          className={cn(
                            "ml-auto h-4 w-4",
                            isDark ? "text-[#525252]" : "text-[#C4C4BF]"
                          )}
                        />
                      ) : (
                        <span
                          className={cn(
                            "text-[11.5px] font-medium",
                            item.value.tone === "ad"
                              ? isDark
                                ? "text-[#D99B43]"
                                : "text-[#A16207]"
                              : item.value.tone === "accent"
                              ? isDark
                                ? "text-[#4DAB78]"
                                : "text-[#1E7E4E]"
                              : isDark
                              ? "text-[#EBEBEB]"
                              : "text-[#111111]"
                          )}
                        >
                          {item.value.primary}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop & tablet comparison table */}
      <div className="mt-10 hidden overflow-x-auto md:block">
        <div className="min-w-[640px]">
          {/* Plan header row */}
          <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-6 items-stretch pb-6">
            <div />
            {PLANS.map((plan) => {
              const priceText =
                billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "flex flex-col justify-between rounded-xl border p-5 transition-colors",
                    plan.highlighted
                      ? isDark
                        ? "border-[#2383E2]/60 bg-[#1D2D3E]/25"
                        : "border-[#2383E2]/50 bg-[#F4F9FE]"
                      : isDark
                      ? "border-white/[0.08] bg-[#202020]"
                      : "border-[#E6E6E4] bg-[#FAFAFA]"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[16px] font-bold tracking-[-0.01em]">
                        {plan.name}
                      </p>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          plan.highlighted
                            ? isDark
                              ? "bg-[#1C3829] text-[#4DAB78]"
                              : "bg-[#E6F4EC] text-[#1E7E4E]"
                            : isDark
                            ? "bg-[#3B2E1E] text-[#D99B43]"
                            : "bg-[#FEF3E2] text-[#A16207]"
                        )}
                      >
                        {plan.badge}
                      </span>
                    </div>
                    <p className="mt-2 flex items-baseline gap-1.5">
                      <span className="text-[28px] font-bold tracking-tight">
                        {priceText}
                      </span>
                      <span
                        className={cn(
                          "text-[12px]",
                          isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                        )}
                      >
                        {plan.unit}
                      </span>
                    </p>
                    <p
                      className={cn(
                        "mt-2 text-[12.5px] leading-snug",
                        isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                      )}
                    >
                      {plan.description}
                    </p>
                  </div>

                  <Link
                    href={plan.href}
                    className={cn(
                      "mt-5 inline-flex h-9 w-full items-center justify-center rounded-full text-[13px] font-medium transition-colors",
                      plan.highlighted
                        ? "bg-[#2383E2] text-white hover:bg-[#1B72C7]"
                        : isDark
                        ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                        : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                    )}
                  >
                    {plan.ctaLabel}
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Grouped Feature Rows */}
          {FEATURE_SECTIONS.map((section, sIdx) => (
            <div key={section.title} className={sIdx > 0 ? "mt-10" : ""}>
              <div
                className={cn(
                  "grid grid-cols-[1.5fr_1fr_1fr] gap-6 pb-3 text-[13px] font-semibold border-b",
                  isDark
                    ? "border-white/[0.1] text-[#9B9A97]"
                    : "border-[#E6E6E4] text-[#6B6B6B]"
                )}
              >
                <span>{section.title}</span>
                <span>Free</span>
                <span>Premium</span>
              </div>

              <div>
                {section.rows.map((row) => {
                  const isTipOpen = hoveredTip === row.label;
                  return (
                    <div
                      key={row.label}
                      className={cn(
                        "grid grid-cols-[1.5fr_1fr_1fr] gap-6 border-b py-4 items-start transition-colors",
                        isDark
                          ? "border-white/[0.08] hover:bg-white/[0.015]"
                          : "border-[#E6E6E4] hover:bg-[#FBFBFA]"
                      )}
                    >
                      {/* Feature name with dotted underline + crisp dark tooltip */}
                      <div className="relative pr-4">
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredTip(row.label)}
                          onMouseLeave={() => setHoveredTip(null)}
                          onFocus={() => setHoveredTip(row.label)}
                          onBlur={() => setHoveredTip(null)}
                          onClick={() =>
                            setHoveredTip((prev) =>
                              prev === row.label ? null : row.label
                            )
                          }
                          className={cn(
                            "text-left text-[13.5px] font-semibold underline decoration-dotted underline-offset-[5px]",
                            isDark
                              ? "text-[#EBEBEB] decoration-[#6E6E6E]"
                              : "text-[#111111] decoration-[#B5B5B0]"
                          )}
                        >
                          {row.label}
                        </button>

                        {isTipOpen && (
                          <div
                            role="tooltip"
                            className="pointer-events-none absolute left-[120px] top-1/2 z-30 w-[250px] -translate-y-1/2 rounded-md bg-[#2A2A2A] px-3 py-2 text-[11.5px] font-medium leading-snug text-white shadow-xl"
                          >
                            {row.tooltip}
                          </div>
                        )}
                      </div>

                      <div className="pr-2">
                        <PlanCell value={row.free} isDark={isDark} />
                      </div>
                      <div className="pr-2">
                        <PlanCell value={row.premium} isDark={isDark} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
