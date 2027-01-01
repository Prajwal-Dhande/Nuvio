"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { DemoRequestModal } from "./DemoRequestModal";
import { cn } from "@/lib/utils";

type CellValue =
  | { type: "check" }
  | { type: "empty" }
  | { type: "text"; primary: string; secondary?: string };

interface FeatureRow {
  label: string;
  tooltip: string;
  free: CellValue;
  plus: CellValue;
  business: CellValue;
  enterprise: CellValue;
}

interface FeatureSection {
  title: string;
  rows: FeatureRow[];
}

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: "₹0",
    annualPrice: "₹0",
    unit: "per seat/month",
    ctaLabel: "Sign up",
    ctaStyle: "primary" as const,
    href: "/workspace",
  },
  {
    id: "plus",
    name: "Plus",
    monthlyPrice: "₹999",
    annualPrice: "₹799",
    unit: "per seat/month",
    ctaLabel: "Get started",
    ctaStyle: "primary" as const,
    href: "/workspace",
  },
  {
    id: "business",
    name: "Business",
    monthlyPrice: "₹1,999",
    annualPrice: "₹1,599",
    unit: "per seat/month",
    ctaLabel: "Get started",
    ctaStyle: "primary" as const,
    href: "/workspace",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPrice: "Custom pricing",
    annualPrice: "Custom pricing",
    unit: "",
    ctaLabel: "Contact us",
    ctaStyle: "secondary" as const,
    href: null,
  },
];

const FEATURE_SECTIONS: FeatureSection[] = [
  {
    title: "Content",
    rows: [
      {
        label: "Block storage",
        tooltip: "Blocks power every paragraph, checklist, table, and embed in Nuvio.",
        free: { type: "text", primary: "Limited" },
        plus: { type: "check" },
        business: { type: "check" },
        enterprise: { type: "check" },
      },
      {
        label: "File uploads",
        tooltip: "Maximum size for a single uploaded image, video, or attachment.",
        free: { type: "text", primary: "Up to 5 MB" },
        plus: { type: "text", primary: "Up to 5 GB" },
        business: { type: "text", primary: "Up to 5 GB" },
        enterprise: { type: "text", primary: "Up to 5 GB" },
      },
      {
        label: "File storage",
        tooltip: "Total cloud storage included across your workspace files.",
        free: { type: "text", primary: "512 MB" },
        plus: { type: "text", primary: "256 GB", secondary: "+ 5 GB / added seat" },
        business: { type: "text", primary: "512 GB", secondary: "+ 10 GB / added seat" },
        enterprise: { type: "text", primary: "Custom" },
      },
      {
        label: "Page history",
        tooltip: "Restore previous snapshots and track edits across pages.",
        free: { type: "text", primary: "7 days" },
        plus: { type: "text", primary: "30 days" },
        business: { type: "text", primary: "90 days" },
        enterprise: { type: "text", primary: "Custom" },
      },
      {
        label: "Verify any page",
        tooltip: "Mark important wikis and docs as verified with renewal reminders.",
        free: { type: "empty" },
        plus: { type: "empty" },
        business: { type: "check" },
        enterprise: { type: "check" },
      },
      {
        label: "Offline",
        tooltip: "Use Nuvio offline on the desktop and mobile app.",
        free: { type: "text", primary: "Choose pages to download for offline use." },
        plus: { type: "text", primary: "Recents and Favorites auto-download for offline use." },
        business: { type: "text", primary: "Recents and Favorites auto-download for offline use." },
        enterprise: { type: "text", primary: "Recents and Favorites auto-download for offline use." },
      },
    ],
  },
  {
    title: "Nuvio AI & Security",
    rows: [
      {
        label: "Nuvio AI",
        tooltip: "Workspace-aware Q&A, summaries, drafting, and code generation.",
        free: { type: "text", primary: "Trial" },
        plus: { type: "text", primary: "Limited" },
        business: { type: "check" },
        enterprise: { type: "check" },
      },
      {
        label: "Meeting Notetaker",
        tooltip: "Live multi-speaker transcripts, AI summaries, and action items.",
        free: { type: "text", primary: "Trial" },
        plus: { type: "text", primary: "Limited" },
        business: { type: "check" },
        enterprise: { type: "check" },
      },
      {
        label: "SAML SSO & Audit log",
        tooltip: "Single sign-on, provisioning, and workspace-wide compliance logs.",
        free: { type: "empty" },
        plus: { type: "empty" },
        business: { type: "text", primary: "SAML SSO" },
        enterprise: { type: "check" },
      },
    ],
  },
];

function PlanCell({ value, isDark }: { value: CellValue; isDark: boolean }) {
  if (value.type === "empty") return null;
  if (value.type === "check") {
    return (
      <Check
        className={cn(
          "h-4 w-4 stroke-[2.2]",
          isDark ? "text-[#EBEBEB]" : "text-[#111111]"
        )}
        aria-label="Included"
      />
    );
  }
  return (
    <div>
      <p
        className={cn(
          "text-[13.5px] leading-snug",
          isDark ? "text-[#D4D4D4]" : "text-[#111111]"
        )}
      >
        {value.primary}
      </p>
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
  const [demoOpen, setDemoOpen] = useState(false);
  const [hoveredTip, setHoveredTip] = useState<string | null>(null);

  const isDark = theme === "dark";

  return (
    <section
      id="pricing"
      className={cn(
        "mx-auto w-full max-w-[1160px] px-6 pt-16 pb-8 sm:pt-24 sm:pb-12 transition-colors",
        isDark ? "text-[#EBEBEB]" : "text-[#111111]"
      )}
    >
      {/* Header row with discreet Annual/Monthly billing toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-[36px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.1]">
          Plans and features
        </h2>

        <div
          className={cn(
            "inline-flex w-fit items-center rounded-full border p-0.5 text-[12px] font-medium",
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
            Annual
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

      {/* Responsive table container */}
      <div className="mt-10 overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Plan header cards row */}
          <div className="grid grid-cols-[1.5fr_repeat(4,1fr)] gap-4 items-end pb-6">
            <div />
            {PLANS.map((plan) => {
              const priceText =
                billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
              return (
                <div key={plan.id} className="pr-2">
                  <p className="text-[14.5px] font-semibold tracking-[-0.01em]">
                    {plan.name}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 text-[12px] leading-snug",
                      isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                    )}
                  >
                    {plan.unit ? (
                      <>
                        <span
                          className={cn(
                            "font-semibold",
                            isDark ? "text-[#EBEBEB]" : "text-[#111111]"
                          )}
                        >
                          {priceText}
                        </span>{" "}
                        {plan.unit}
                      </>
                    ) : (
                      <span>{priceText}</span>
                    )}
                  </p>

                  {plan.href ? (
                    <Link
                      href={plan.href}
                      className={cn(
                        "mt-3.5 inline-flex h-8 w-full items-center justify-center rounded-full text-[12.5px] font-medium transition-colors",
                        isDark
                          ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                          : "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                      )}
                    >
                      {plan.ctaLabel}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDemoOpen(true)}
                      className={cn(
                        "mt-3.5 inline-flex h-8 w-full items-center justify-center rounded-full border text-[12.5px] font-medium transition-colors",
                        isDark
                          ? "border-white/10 bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                          : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111] hover:bg-[#ECECE9]"
                      )}
                    >
                      {plan.ctaLabel}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Grouped Feature Rows */}
          {FEATURE_SECTIONS.map((section, sIdx) => (
            <div key={section.title} className={sIdx > 0 ? "mt-10" : ""}>
              <div
                className={cn(
                  "pb-3 text-[13px] font-medium border-b",
                  isDark
                    ? "border-white/[0.1] text-[#9B9A97]"
                    : "border-[#E6E6E4] text-[#6B6B6B]"
                )}
              >
                {section.title}
              </div>

              <div>
                {section.rows.map((row) => {
                  const isTipOpen = hoveredTip === row.label;
                  return (
                    <div
                      key={row.label}
                      className={cn(
                        "grid grid-cols-[1.5fr_repeat(4,1fr)] gap-4 border-b py-4 items-start transition-colors",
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
                            className="pointer-events-none absolute left-[120px] top-1/2 z-30 w-[235px] -translate-y-1/2 rounded-md bg-[#2A2A2A] px-3 py-2 text-[11.5px] font-medium leading-snug text-white shadow-xl"
                          >
                            {row.tooltip}
                          </div>
                        )}
                      </div>

                      <div className="pr-2">
                        <PlanCell value={row.free} isDark={isDark} />
                      </div>
                      <div className="pr-2">
                        <PlanCell value={row.plus} isDark={isDark} />
                      </div>
                      <div className="pr-2">
                        <PlanCell value={row.business} isDark={isDark} />
                      </div>
                      <div className="pr-2">
                        <PlanCell value={row.enterprise} isDark={isDark} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <DemoRequestModal
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        theme={theme}
      />
    </section>
  );
}
