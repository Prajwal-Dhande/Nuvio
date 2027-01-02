"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Server,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

interface DemoAd {
  id: string;
  brand: string;
  domain: string;
  headline: string;
  description: string;
  cta: string;
  badgeColor: string;
  accentBg: string;
  icon: "pulse" | "wallet" | "server" | "layers";
}

const DEMO_ADS: DemoAd[] = [
  {
    id: "ad-cloudpulse",
    brand: "CloudPulse",
    domain: "cloudpulse.dev",
    headline: "Monitor API latency & uptime in real time",
    description:
      "Instant WhatsApp & Slack downtime alerts with live status pages — free for teams under 10.",
    cta: "Try Free",
    badgeColor: "bg-[#2563EB] text-white",
    accentBg: "bg-[#1D2D3E]",
    icon: "pulse",
  },
  {
    id: "ad-payflow",
    brand: "PayFlow India",
    domain: "payflow.in",
    headline: "Automated UPI & GST invoicing for growing teams",
    description:
      "Create recurring client bills, reconcile payouts in INR, and zero setup fee for startups.",
    cta: "Learn More",
    badgeColor: "bg-[#059669] text-white",
    accentBg: "bg-[#1C3829]",
    icon: "wallet",
  },
  {
    id: "ad-hostdeck",
    brand: "HostDeck Cloud",
    domain: "hostdeck.cloud",
    headline: "Deploy full-stack apps in Mumbai (ap-south-1)",
    description:
      "Sub-25ms response times, managed Postgres, and automatic HTTPS with zero server setup.",
    cta: "Start Building",
    badgeColor: "bg-[#D97706] text-white",
    accentBg: "bg-[#3B2E1E]",
    icon: "server",
  },
  {
    id: "ad-sprintboard",
    brand: "SprintBoard Pro",
    domain: "sprintboard.co",
    headline: "300+ clean product templates & UI handoff kits",
    description:
      "Ship roadmaps, sprint checklists, and design specs 3× faster across engineering and design.",
    cta: "Explore Kit",
    badgeColor: "bg-[#7C3AED] text-white",
    accentBg: "bg-[#2D243B]",
    icon: "layers",
  },
];

function AdIcon({ icon }: { icon: DemoAd["icon"] }) {
  if (icon === "pulse") return <Zap className="h-5 w-5" />;
  if (icon === "wallet") return <Wallet className="h-5 w-5" />;
  if (icon === "server") return <Server className="h-5 w-5" />;
  return <Layers className="h-5 w-5" />;
}

export function FreeAdBanner() {
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const pushToast = useWorkspaceStore((s) => s.pushToast);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (userPlan !== "free") return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % DEMO_ADS.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [userPlan]);

  if (userPlan !== "free") return null;

  const ad = DEMO_ADS[index];

  function prevAd() {
    setIndex((i) => (i - 1 + DEMO_ADS.length) % DEMO_ADS.length);
  }

  function nextAd() {
    setIndex((i) => (i + 1) % DEMO_ADS.length);
  }

  return (
    <div
      className="flex shrink-0 flex-row items-center justify-between gap-2.5 border-t border-white/[0.1] bg-[#202020] px-3 py-2 sm:min-h-[76px] sm:gap-4 sm:px-5 sm:py-2.5"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {/* Left: Brand thumbnail + Ad copy */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm sm:h-12 sm:w-12",
            ad.badgeColor
          )}
        >
          <AdIcon icon={ad.icon} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex shrink-0 items-center rounded border border-white/15 bg-[#2A2A2A] px-1 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#9B9A97]">
              Ad
            </span>
            <span className="truncate text-[10.5px] font-semibold text-[#9B9A97] sm:text-[11px]">
              {ad.brand}
            </span>
            <span className="hidden text-[10.5px] text-[#6E6E6E] sm:inline">
              • {ad.domain} • Demo Sponsor
            </span>
          </div>

          <p className="mt-0.5 truncate text-[12px] font-semibold leading-snug text-[#EBEBEB] sm:text-[13.5px]">
            {ad.headline}
          </p>
          <p className="hidden truncate text-[11.5px] text-[#9B9A97] md:block">
            {ad.description}
          </p>
        </div>
      </div>

      {/* Right: Carousel controls (tablet/desktop) + Demo CTA + Remove ads */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            onClick={prevAd}
            aria-label="Previous demo ad"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <div className="hidden items-center gap-1 px-1 lg:flex">
            {DEMO_ADS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show ${item.brand} demo ad`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index
                    ? "w-4 bg-[#2383E2]"
                    : "w-1.5 bg-[#525252] hover:bg-[#9B9A97]"
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={nextAd}
            aria-label="Next demo ad"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            pushToast(
              `Demo ad preview: "${ad.brand}" (${ad.domain}). Upgrade to Premium to remove all ads.`
            )
          }
          className="hidden sm:inline-flex h-8 items-center gap-1 rounded-md border border-white/15 bg-[#242424] px-3 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] transition-colors whitespace-nowrap"
        >
          {ad.cta}
          <ExternalLink className="h-3 w-3 opacity-75" />
        </button>

        <button
          type="button"
          onClick={() => setUpgradeModalOpen(true)}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#2383E2] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1B72C7] transition-colors whitespace-nowrap sm:gap-1.5 sm:px-3 sm:text-[11.5px]"
        >
          <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Remove ads</span>
          <span className="sm:hidden">No ads</span>
        </button>
      </div>
    </div>
  );
}
