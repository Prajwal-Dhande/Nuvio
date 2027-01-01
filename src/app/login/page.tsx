"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Shield, Users } from "lucide-react";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TEAM_MEMBERS } from "@/store/seed";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

const REGULAR_MEMBERS = TEAM_MEMBERS.filter((m) => m.role !== "Admin");
const ADMIN_USER = TEAM_MEMBERS[0];

export default function LoginPage() {
  const router = useRouter();
  const loginAs = useWorkspaceStore((s) => s.loginAs);
  const storeMembers = useWorkspaceStore((s) => s.teamMembers);
  const hydrateFromSupabase = useWorkspaceStore((s) => s.hydrateFromSupabase);

  const [mounted, setMounted] = useState(false);
  const activeRoster = mounted && storeMembers.length ? storeMembers : TEAM_MEMBERS;
  const regularMembers = activeRoster.filter((m) => m.role !== "Admin");
  const memberOptions = regularMembers.length ? regularMembers : REGULAR_MEMBERS;

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [memberName, setMemberName] = useState(REGULAR_MEMBERS[0].name);
  const [memberEmail, setMemberEmail] = useState("sarah@nuvio.app");
  const [memberPassword, setMemberPassword] = useState("member123");

  const [adminEmail, setAdminEmail] = useState("admin@nuvio.app");
  const [adminPassword, setAdminPassword] = useState("admin123");
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    setMounted(true);
    hydrateFromSupabase();
    try {
      const saved = window.localStorage.getItem("nuvio-landing-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      // ignore
    }
  }, [hydrateFromSupabase]);

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem("nuvio-landing-theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  }

  function handleMemberLogin(e: React.FormEvent) {
    e.preventDefault();
    const chosen =
      memberOptions.find((m) => m.name === memberName) ?? memberOptions[0];
    loginAs("member", chosen, memberEmail.trim() || "member@nuvio.app");
    router.push("/workspace");
  }

  function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!adminEmail.trim() || adminPassword.trim().length < 4) {
      setAdminError("Enter your Admin email and password (demo: admin123).");
      return;
    }
    setAdminError("");
    loginAs("admin", ADMIN_USER, adminEmail.trim());
    router.push("/workspace");
  }

  const isDark = theme === "dark";

  return (
    <main
      className={cn(
        "min-h-screen flex flex-col transition-colors duration-200",
        isDark ? "bg-[#191919] text-[#EBEBEB]" : "bg-[#F7F7F5] text-[#111111]"
      )}
    >
      {/* Top Navbar */}
      <header
        className={cn(
          "border-b px-4 sm:px-6 h-14 flex items-center justify-between",
          isDark
            ? "border-white/[0.08] bg-[#191919]"
            : "border-[#E6E6E4] bg-[#FFFFFF]"
        )}
      >
        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-2 text-[13px] font-medium transition-colors",
            isDark
              ? "text-[#9B9A97] hover:text-[#EBEBEB]"
              : "text-[#6B6B6B] hover:text-[#111111]"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back to home</span>
        </Link>

        <Link href="/" className={isDark ? "text-[#EBEBEB]" : "text-[#111111]"}>
          <NuvioLogo size={25} showWordmark />
        </Link>

        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      {/* Dual Login Panels */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center max-w-xl mb-8">
          <h1 className="text-[30px] sm:text-[38px] font-bold tracking-[-0.03em] leading-tight">
            Sign in to Nuvio
          </h1>
          <p
            className={cn(
              "mt-2 text-[14px]",
              isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
            )}
          >
            Choose your login portal — collaborate inside assigned task group chats as a Member, or oversee teams and chats as an Admin.
          </p>
        </div>

        <div className="w-full max-w-[920px] grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Panel 1: Team Member Login */}
          <form
            onSubmit={handleMemberLogin}
            className={cn(
              "rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-colors",
              isDark
                ? "border-white/[0.1] bg-[#202020]"
                : "border-[#E6E6E4] bg-[#FFFFFF] shadow-sm"
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-xl",
                    isDark
                      ? "bg-[#1C3829] text-[#4DAB78]"
                      : "bg-[#E6F4EC] text-[#1E7E4E]"
                  )}
                >
                  <Users className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    isDark
                      ? "bg-[#2A2A2A] text-[#9B9A97]"
                      : "bg-[#F3F3F0] text-[#5F5E5B]"
                  )}
                >
                  Member Portal
                </span>
              </div>

              <h2 className="mt-4 text-[20px] font-bold tracking-tight">
                Team Member Login
              </h2>
              <p
                className={cn(
                  "mt-1 text-[12.5px]",
                  isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                )}
              >
                Access your assigned tasks, shared group chats, docs, habits, and focus timer.
              </p>

              <div className="mt-5 space-y-3">
                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    Select Demo Member
                  </label>
                  <select
                    value={memberName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMemberName(val);
                      const slug = val.split(" ")[0].toLowerCase();
                      setMemberEmail(`${slug}@nuvio.app`);
                    }}
                    className={cn(
                      "h-9 w-full rounded-lg border px-3 text-[13px] outline-none",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                        : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
                    )}
                  >
                    {memberOptions.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name} — {m.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    Work email
                  </label>
                  <input
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    className={cn(
                      "h-9 w-full rounded-lg border px-3 text-[13px] outline-none focus:border-[#2383E2]",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                        : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={memberPassword}
                    onChange={(e) => setMemberPassword(e.target.value)}
                    className={cn(
                      "h-9 w-full rounded-lg border px-3 text-[13px] outline-none focus:border-[#2383E2]",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                        : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
                    )}
                  />
                </div>
              </div>

              <ul
                className={cn(
                  "mt-4 space-y-1.5 text-[11.5px]",
                  isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                )}
              >
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4DAB78]" />
                  Group chat visible for tasks assigned to you
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4DAB78]" />
                  Update subtasks, upload files &amp; post updates
                </li>
              </ul>
            </div>

            <button
              type="submit"
              className={cn(
                "mt-6 h-10 w-full rounded-lg border text-[13px] font-semibold transition-colors",
                isDark
                  ? "border-white/15 bg-[#2A2A2A] text-[#EBEBEB] hover:bg-[#353535]"
                  : "border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#F3F3F0]"
              )}
            >
              Sign in as {memberName.split(" ")[0]}
            </button>
          </form>

          {/* Panel 2: Admin Login */}
          <form
            onSubmit={handleAdminLogin}
            className={cn(
              "rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-colors",
              isDark
                ? "border-[#2383E2]/50 bg-[#202020]"
                : "border-[#2383E2]/40 bg-[#FFFFFF] shadow-sm"
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-xl",
                    isDark
                      ? "bg-[#1D2D3E] text-[#529CCA]"
                      : "bg-[#E3EFFA] text-[#1F6BB2]"
                  )}
                >
                  <Shield className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#2383E2] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Admin Portal
                </span>
              </div>

              <h2 className="mt-4 text-[20px] font-bold tracking-tight">
                Admin Login
              </h2>
              <p
                className={cn(
                  "mt-1 text-[12.5px]",
                  isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                )}
              >
                Oversee all task group chats, assign multi-member teams, balance workload, and manage policies.
              </p>

              <div className="mt-5 space-y-3">
                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    Admin email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@nuvio.app"
                    className={cn(
                      "h-9 w-full rounded-lg border px-3 text-[13px] outline-none focus:border-[#2383E2]",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                        : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    Admin password
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className={cn(
                      "h-9 w-full rounded-lg border px-3 text-[13px] outline-none focus:border-[#2383E2]",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                        : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
                    )}
                  />
                </div>

                <p
                  className={cn(
                    "rounded-lg px-3 py-2 text-[11px]",
                    isDark
                      ? "bg-[#1D2D3E]/50 text-[#7FB8E6]"
                      : "bg-[#EEF5FC] text-[#1F6BB2]"
                  )}
                >
                  Demo Admin: <strong>admin@nuvio.app</strong> / <strong>admin123</strong> (pre-filled)
                </p>

                {adminError && (
                  <p className="text-[11.5px] text-[#E06C65]">{adminError}</p>
                )}
              </div>

              <ul
                className={cn(
                  "mt-4 space-y-1.5 text-[11.5px]",
                  isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                )}
              >
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2383E2]" />
                  Oversee &amp; audit every team group chat
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2383E2]" />
                  Assign 1–5 members to tasks &amp; rebalance workload
                </li>
              </ul>
            </div>

            <button
              type="submit"
              className="mt-6 h-10 w-full rounded-lg bg-[#2383E2] text-[13px] font-semibold text-white hover:bg-[#1B72C7] transition-colors"
            >
              Sign in as Admin
            </button>
          </form>
        </div>

        <p
          className={cn(
            "mt-6 text-[11.5px]",
            isDark ? "text-[#6E6E6E]" : "text-[#8A8A86]"
          )}
        >
          Note: Frontend role simulation powered by local state — connect Supabase Auth for production SSO &amp; real passwords.
        </p>
      </section>
    </main>
  );
}
