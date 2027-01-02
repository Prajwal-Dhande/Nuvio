"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Globe } from "lucide-react";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  "English (US)",
  "English (UK)",
  "Deutsch",
  "Français",
  "Español",
  "日本語",
];

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#preview" },
      { label: "What's New", href: "/login" },
      { label: "Nuvio AI", href: "/login" },
      { label: "Pricing", href: "#pricing" },
      { label: "Request a demo", href: "#preview" },
      { label: "Download", href: "/login" },
    ],
    extra: { label: "Explore more", href: "/login" },
  },
  {
    title: "Resources",
    links: [
      { label: "Customer stories", href: "#preview" },
      { label: "Connections", href: "/login" },
      { label: "Marketplace", href: "/login" },
      { label: "Help Center", href: "#faq" },
      { label: "Academy", href: "/login" },
      { label: "Community", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "#preview" },
      { label: "Careers", href: "/login" },
      { label: "Security", href: "#faq" },
      { label: "Status", href: "/login" },
      { label: "Terms & privacy", href: "#faq" },
      { label: "Your privacy rights", href: "#faq" },
    ],
  },
  {
    title: "Nuvio for",
    links: [
      { label: "Enterprise", href: "/login" },
      { label: "Small businesses", href: "/login" },
      { label: "Startups", href: "/login" },
      { label: "Developers", href: "/login" },
    ],
  },
];

export function LandingFooter({ theme }: { theme: "light" | "dark" }) {
  const [language, setLanguage] = useState("English (US)");
  const [langOpen, setLangOpen] = useState(false);
  const [cookieSaved, setCookieSaved] = useState(false);

  const isDark = theme === "dark";

  return (
    <footer
      id="footer"
      className={cn(
        "border-t transition-colors",
        isDark
          ? "border-white/[0.08] bg-[#191919] text-[#EBEBEB]"
          : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
      )}
    >
      <div className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6 sm:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          {/* Brand + editorial quote column */}
          <div className="flex flex-col justify-between gap-10 lg:pr-8">
            <Link
              href="/"
              aria-label="Nuvio Home"
              className={cn(
                "w-fit transition-colors",
                isDark ? "text-[#EBEBEB]" : "text-[#111111]"
              )}
            >
              <NuvioLogo size={28} showWordmark wordmarkClassName="text-[19px]" />
            </Link>

            <div>
              <blockquote
                className={cn(
                  "font-serif text-[14.5px] leading-relaxed",
                  isDark ? "text-[#D4D4D4]" : "text-[#1F2937]"
                )}
              >
                &ldquo;We shape our tools,
                <br />
                and thereafter our tools shape us.&rdquo;
              </blockquote>
              <p
                className={cn(
                  "mt-3 text-[12px]",
                  isDark ? "text-[#6E6E6E]" : "text-[#6B6B6B]"
                )}
              >
                Marshall McLuhan
              </p>
            </div>
          </div>

          {/* 4 clean directory columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3
                className={cn(
                  "text-[12px] font-medium mb-3.5",
                  isDark ? "text-[#6E6E6E]" : "text-[#6B6B6B]"
                )}
              >
                {col.title}
              </h3>
              <ul className="space-y-2.5 text-[13.5px]">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.label === "Download" ? (
                      <InstallAppButton
                        variant="footer-link"
                        theme={theme}
                        label="Download"
                      />
                    ) : link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className={cn(
                          "transition-colors",
                          isDark
                            ? "text-[#D4D4D4] hover:text-white"
                            : "text-[#111111] hover:text-[#6B6B6B]"
                        )}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className={cn(
                          "transition-colors",
                          isDark
                            ? "text-[#D4D4D4] hover:text-white"
                            : "text-[#111111] hover:text-[#6B6B6B]"
                        )}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>

              {col.extra && (
                <Link
                  href={col.extra.href}
                  className={cn(
                    "mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors",
                    isDark
                      ? "text-[#9B9A97] hover:text-white"
                      : "text-[#6B6B6B] hover:text-[#111111]"
                  )}
                >
                  {col.extra.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>

        {/* Bottom legal & language bar */}
        <div
          className={cn(
            "mt-16 flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between border-t",
            isDark ? "border-white/[0.06]" : "border-[#F0F0EE]"
          )}
        >
          <div className="hidden lg:block w-[220px]" />

          <div
            className={cn(
              "flex flex-wrap items-center gap-6 text-[12.5px]",
              isDark ? "text-[#6E6E6E]" : "text-[#6B6B6B]"
            )}
          >
            <span>© 2026 Nuvio Labs, Inc.</span>
            <button
              type="button"
              onClick={() => {
                setCookieSaved(true);
                window.setTimeout(() => setCookieSaved(false), 2200);
              }}
              className={cn(
                "transition-colors",
                isDark ? "hover:text-[#EBEBEB]" : "hover:text-[#111111]"
              )}
            >
              {cookieSaved ? "Preferences saved" : "Cookie settings"}
            </button>
          </div>

          <div className="relative w-fit">
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              aria-expanded={langOpen}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[12.5px] font-medium transition-colors",
                isDark
                  ? "border-white/15 bg-[#202020] text-[#EBEBEB] hover:bg-[#2A2A2A]"
                  : "border-[#E6E6E4] bg-white text-[#111111] hover:bg-[#F7F7F5]"
              )}
            >
              <Globe className="h-3.5 w-3.5 opacity-80" />
              <span>{language}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>

            {langOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setLangOpen(false)}
                />
                <div
                  className={cn(
                    "absolute bottom-11 right-0 z-40 w-44 rounded-lg border p-1 shadow-xl text-[12.5px]",
                    isDark
                      ? "border-white/10 bg-[#242424] text-[#EBEBEB]"
                      : "border-[#E6E6E4] bg-white text-[#111111]"
                  )}
                >
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setLanguage(lang);
                        setLangOpen(false);
                      }}
                      className={cn(
                        "block w-full rounded-md px-3 py-1.5 text-left transition-colors",
                        language === lang
                          ? isDark
                            ? "bg-[#2F2F2F] font-medium"
                            : "bg-[#F3F3F0] font-medium"
                          : isDark
                          ? "hover:bg-[#2F2F2F]"
                          : "hover:bg-[#F7F7F5]"
                      )}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
