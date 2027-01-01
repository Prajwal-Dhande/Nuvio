"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  Users,
} from "lucide-react";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Avatar } from "@/components/ui/Avatar";
import { TEAM_MEMBERS } from "@/store/seed";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";

const REGULAR_MEMBERS = TEAM_MEMBERS.filter((m) => m.role !== "Admin");
const ADMIN_USER = TEAM_MEMBERS[0];

export default function LoginPage() {
  const router = useRouter();
  const loginAs = useWorkspaceStore((s) => s.loginAs);
  const storeMembers = useWorkspaceStore((s) => s.teamMembers);
  const hydrateFromSupabase = useWorkspaceStore((s) => s.hydrateFromSupabase);
  const supabaseStatus = useWorkspaceStore((s) => s.supabaseStatus);

  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<"member" | "admin">("member");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [memberName, setMemberName] = useState(REGULAR_MEMBERS[0].name);
  const [memberEmail, setMemberEmail] = useState("sarah@nuvio.app");
  const [memberPassword, setMemberPassword] = useState("member123");
  const [showMemberPw, setShowMemberPw] = useState(false);

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  const activeRoster = mounted && storeMembers.length ? storeMembers : TEAM_MEMBERS;
  const regularMembers = activeRoster.filter((m) => m.role !== "Admin");
  const memberOptions = regularMembers.length ? regularMembers : REGULAR_MEMBERS;
  const selectedMember =
    memberOptions.find((m) => m.name === memberName) ?? memberOptions[0];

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
    loginAs("member", selectedMember, memberEmail.trim() || "member@nuvio.app");
    router.push("/workspace");
  }

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    const trimmedEmail = adminEmail.trim();
    if (!trimmedEmail || !adminPassword) {
      setAdminError("Please enter both admin email and password.");
      return;
    }

    setAdminLoading(true);
    setAdminError("");
    try {
      const res = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password: adminPassword }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAdminError(data.error || "Invalid admin email or password.");
        return;
      }
      loginAs("admin", ADMIN_USER, data.email || trimmedEmail);
      router.push("/workspace");
    } catch {
      setAdminError("Could not verify credentials. Please try again.");
    } finally {
      setAdminLoading(false);
    }
  }

  const isDark = theme === "dark";
  const isAdminMode = mode === "admin";

  const inputClass = cn(
    "h-10 w-full rounded-lg border pl-9 pr-3 text-[13px] outline-none transition-colors focus:border-[#2383E2]",
    isDark
      ? "border-white/10 bg-[#191919] text-[#EBEBEB] placeholder:text-[#6E6E6E]"
      : "border-[#E6E6E4] bg-[#FBFBFA] text-[#111111] placeholder:text-[#9CA3AF] focus:bg-white"
  );

  return (
    <main
      className={cn(
        "min-h-screen flex flex-col transition-colors duration-200",
        isDark ? "bg-[#141414] text-[#EBEBEB]" : "bg-[#F5F5F3] text-[#111111]"
      )}
    >
      {/* Top Navbar */}
      <header
        className={cn(
          "h-14 border-b px-4 sm:px-6 flex items-center justify-between transition-colors",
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

        <div className="flex items-center gap-2.5">
          {mounted && isSupabaseConfigured && supabaseStatus === "synced" && (
            <span
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                isDark
                  ? "bg-[#1C3829] text-[#4DAB78]"
                  : "bg-[#E6F4EC] text-[#1E7E4E]"
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              Live DB
            </span>
          )}
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      {/* Center Stage */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        {/* Mobile Segmented Sliding Switcher (<md only) */}
        <div
          className={cn(
            "relative mb-5 grid w-full max-w-[440px] grid-cols-2 rounded-xl border p-1 md:hidden",
            isDark
              ? "border-white/10 bg-[#202020]"
              : "border-[#E6E6E4] bg-[#FFFFFF]"
          )}
        >
          <span
            className={cn(
              "pointer-events-none absolute left-1 top-1 bottom-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-300 ease-out",
              isAdminMode
                ? "translate-x-full bg-[#2383E2]"
                : isDark
                ? "translate-x-0 bg-[#2F2F2F]"
                : "translate-x-0 bg-[#111111]"
            )}
          />
          <button
            type="button"
            onClick={() => setMode("member")}
            className={cn(
              "relative z-10 flex h-9 items-center justify-center gap-1.5 text-[12.5px] font-semibold transition-colors",
              !isAdminMode
                ? "text-white"
                : isDark
                ? "text-[#9B9A97]"
                : "text-[#6B6B6B]"
            )}
          >
            <Users className="h-3.5 w-3.5" />
            Member
          </button>
          <button
            type="button"
            onClick={() => setMode("admin")}
            className={cn(
              "relative z-10 flex h-9 items-center justify-center gap-1.5 text-[12.5px] font-semibold transition-colors",
              isAdminMode
                ? "text-white"
                : isDark
                ? "text-[#9B9A97]"
                : "text-[#6B6B6B]"
            )}
          >
            <Shield className="h-3.5 w-3.5" />
            Admin
          </button>
        </div>

        {/* Iconic Sliding Split-Panel Auth Container */}
        <div
          className={cn(
            "relative w-full max-w-[920px] overflow-hidden rounded-2xl border shadow-[0_24px_70px_-30px_rgba(0,0,0,0.28)] transition-colors",
            isDark
              ? "border-white/[0.1] bg-[#202020]"
              : "border-[#E4E4E0] bg-[#FFFFFF]"
          )}
        >
          {/* ================= MOBILE SLIDER (<md) ================= */}
          <div className="md:hidden overflow-hidden">
            <div
              className="flex w-[200%] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{
                transform: isAdminMode ? "translateX(-50%)" : "translateX(0%)",
              }}
            >
              {/* Mobile Member Form */}
              <form
                onSubmit={handleMemberLogin}
                className="w-1/2 p-6 space-y-4"
              >
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      isDark
                        ? "bg-[#1C3829] text-[#4DAB78]"
                        : "bg-[#E6F4EC] text-[#1E7E4E]"
                    )}
                  >
                    <Users className="h-3 w-3" />
                    Member Portal
                  </span>
                  <h1 className="mt-3 text-[24px] font-bold tracking-tight">
                    Team Member Login
                  </h1>
                  <p
                    className={cn(
                      "mt-1 text-[12.5px]",
                      isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                    )}
                  >
                    Sign in to access your assigned tasks and group chats.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium">
                      Select team member
                    </label>
                    <select
                      value={memberName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMemberName(val);
                        setMemberEmail(`${val.split(" ")[0].toLowerCase()}@nuvio.app`);
                      }}
                      className={cn(
                        "h-10 w-full rounded-lg border px-3 text-[13px] outline-none",
                        isDark
                          ? "border-white/10 bg-[#191919] text-[#EBEBEB]"
                          : "border-[#E6E6E4] bg-[#FBFBFA] text-[#111111]"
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
                    <label className="mb-1 block text-[11.5px] font-medium">
                      Work email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type="email"
                        required
                        value={memberEmail}
                        onChange={(e) => setMemberEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type={showMemberPw ? "text" : "password"}
                        required
                        value={memberPassword}
                        onChange={(e) => setMemberPassword(e.target.value)}
                        className={cn(inputClass, "pr-10")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowMemberPw((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E]"
                      >
                        {showMemberPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn(
                    "flex h-10 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-semibold transition-colors",
                    isDark
                      ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                      : "bg-[#111111] text-white hover:bg-[#262626]"
                  )}
                >
                  Sign in as {selectedMember.name.split(" ")[0]}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Mobile Admin Form */}
              <form
                onSubmit={handleAdminLogin}
                className="w-1/2 p-6 space-y-4"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2383E2] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    <Shield className="h-3 w-3" />
                    Admin Portal
                  </span>
                  <h2 className="mt-3 text-[24px] font-bold tracking-tight">
                    Admin Login
                  </h2>
                  <p
                    className={cn(
                      "mt-1 text-[12.5px]",
                      isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                    )}
                  >
                    Manage team members, assign tasks, and oversee every chat.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium">
                      Admin email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type="email"
                        required
                        autoComplete="username"
                        placeholder="Enter admin email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium">
                      Admin password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type={showAdminPw ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        placeholder="Enter admin password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className={cn(inputClass, "pr-10")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPw((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E]"
                      >
                        {showAdminPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {adminError && (
                    <p className="text-[11.5px] text-[#E06C65]">{adminError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={adminLoading}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2383E2] text-[13px] font-semibold text-white hover:bg-[#1B72C7] disabled:opacity-60 transition-colors"
                >
                  {adminLoading ? "Verifying..." : "Sign in as Admin"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>

          {/* ================= DESKTOP SLIDING SPLIT PANEL (md+) ================= */}
          <div className="relative hidden md:grid md:grid-cols-2 min-h-[540px]">
            {/* Left Fixed Slot: TEAM MEMBER LOGIN FORM */}
            <form
              onSubmit={handleMemberLogin}
              aria-hidden={isAdminMode}
              className={cn(
                "flex flex-col justify-between p-9 lg:p-11 transition-opacity duration-300",
                isAdminMode ? "pointer-events-none opacity-0" : "opacity-100"
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      isDark
                        ? "bg-[#1C3829] text-[#4DAB78]"
                        : "bg-[#E6F4EC] text-[#1E7E4E]"
                    )}
                  >
                    <Users className="h-3 w-3" />
                    Member Portal
                  </span>
                </div>

                <h1 className="mt-5 text-[28px] font-bold tracking-[-0.025em] leading-tight">
                  Team Member Login
                </h1>
                <p
                  className={cn(
                    "mt-1.5 text-[13px] leading-relaxed",
                    isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                  )}
                >
                  Access assigned tasks, shared group chats, docs, habits, and focus timer.
                </p>

                {/* Quick Member Avatar Chips */}
                <div className="mt-5">
                  <label className="mb-2 block text-[11.5px] font-medium text-[#6B6B6B]">
                    Choose account
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {memberOptions.map((m) => {
                      const active = m.name === selectedMember.name;
                      return (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => {
                            setMemberName(m.name);
                            setMemberEmail(
                              `${m.name.split(" ")[0].toLowerCase()}@nuvio.app`
                            );
                          }}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                            active
                              ? isDark
                                ? "border-[#EBEBEB] bg-[#2F2F2F] text-[#EBEBEB]"
                                : "border-[#111111] bg-[#111111] text-white"
                              : isDark
                              ? "border-white/10 bg-[#191919] text-[#9B9A97] hover:text-[#EBEBEB]"
                              : "border-[#E6E6E4] bg-[#F7F7F5] text-[#5F5E5B] hover:border-[#C7C7C2]"
                          )}
                        >
                          <Avatar initials={m.initials} color={m.color} size="xs" />
                          {m.name.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium">
                      Work email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type="email"
                        required
                        tabIndex={isAdminMode ? -1 : 0}
                        value={memberEmail}
                        onChange={(e) => setMemberEmail(e.target.value)}
                        placeholder="you@nuvio.app"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type={showMemberPw ? "text" : "password"}
                        required
                        tabIndex={isAdminMode ? -1 : 0}
                        value={memberPassword}
                        onChange={(e) => setMemberPassword(e.target.value)}
                        className={cn(inputClass, "pr-10")}
                      />
                      <button
                        type="button"
                        tabIndex={isAdminMode ? -1 : 0}
                        onClick={() => setShowMemberPw((v) => !v)}
                        aria-label="Toggle member password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] hover:text-[#2383E2]"
                      >
                        {showMemberPw ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="submit"
                  tabIndex={isAdminMode ? -1 : 0}
                  className={cn(
                    "flex h-10 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-semibold transition-colors",
                    isDark
                      ? "bg-[#EBEBEB] text-[#111111] hover:bg-white"
                      : "bg-[#111111] text-white hover:bg-[#262626]"
                  )}
                >
                  Sign in as {selectedMember.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p
                  className={cn(
                    "text-center text-[11.5px]",
                    isDark ? "text-[#6E6E6E]" : "text-[#8A8A86]"
                  )}
                >
                  Are you a workspace Admin?{" "}
                  <button
                    type="button"
                    tabIndex={isAdminMode ? -1 : 0}
                    onClick={() => setMode("admin")}
                    className="font-semibold text-[#2383E2] hover:underline"
                  >
                    Switch to Admin Login
                  </button>
                </p>
              </div>
            </form>

            {/* Right Fixed Slot: ADMIN LOGIN FORM */}
            <form
              onSubmit={handleAdminLogin}
              aria-hidden={!isAdminMode}
              className={cn(
                "flex flex-col justify-between p-9 lg:p-11 transition-opacity duration-300",
                isAdminMode ? "opacity-100" : "pointer-events-none opacity-0"
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2383E2] px-2.5 py-1 text-[11px] font-semibold text-white">
                    <Shield className="h-3 w-3" />
                    Admin Portal
                  </span>
                </div>

                <h2 className="mt-5 text-[28px] font-bold tracking-[-0.025em] leading-tight">
                  Admin Login
                </h2>
                <p
                  className={cn(
                    "mt-1.5 text-[13px] leading-relaxed",
                    isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                  )}
                >
                  Oversee all task group chats, assign multi-member teams, add/remove members, and manage workflows.
                </p>

                <div className="mt-6 space-y-3.5">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium">
                      Admin email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type="email"
                        required
                        autoComplete="username"
                        tabIndex={isAdminMode ? 0 : -1}
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="Enter admin email"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-medium">
                      Admin password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
                      <input
                        type={showAdminPw ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        tabIndex={isAdminMode ? 0 : -1}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter admin password"
                        className={cn(inputClass, "pr-10")}
                      />
                      <button
                        type="button"
                        tabIndex={isAdminMode ? 0 : -1}
                        onClick={() => setShowAdminPw((v) => !v)}
                        aria-label="Toggle admin password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] hover:text-[#2383E2]"
                      >
                        {showAdminPw ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p
                    className={cn(
                      "rounded-lg border px-3.5 py-2.5 text-[11.5px]",
                      isDark
                        ? "border-white/10 bg-[#191919] text-[#9B9A97]"
                        : "border-[#E6E6E4] bg-[#F7F7F5] text-[#6B6B6B]"
                    )}
                  >
                    Restricted to authorized workspace administrators. Contact your owner for access.
                  </p>

                  {adminError && (
                    <p className="text-[12px] text-[#E06C65]">{adminError}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="submit"
                  disabled={adminLoading}
                  tabIndex={isAdminMode ? 0 : -1}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2383E2] text-[13px] font-semibold text-white hover:bg-[#1B72C7] disabled:opacity-60 transition-colors"
                >
                  {adminLoading ? "Verifying..." : "Sign in as Admin"}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p
                  className={cn(
                    "text-center text-[11.5px]",
                    isDark ? "text-[#6E6E6E]" : "text-[#8A8A86]"
                  )}
                >
                  Looking for your daily tasks?{" "}
                  <button
                    type="button"
                    tabIndex={isAdminMode ? 0 : -1}
                    onClick={() => setMode("member")}
                    className="font-semibold text-[#2383E2] hover:underline"
                  >
                    Switch to Member Login
                  </button>
                </p>
              </div>
            </form>

            {/* ================= SLIDING ARCHITECTURAL OVERLAY ================= */}
            <div
              className={cn(
                "absolute inset-y-0 left-1/2 z-20 flex w-1/2 flex-col justify-between overflow-hidden p-9 lg:p-11 text-white transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]",
                isAdminMode ? "-translate-x-full bg-[#0F233A]" : "translate-x-0 bg-[#141414]"
              )}
            >
              {/* Subtle architectural hairline grid pattern */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                }}
              />

              <div className="relative flex items-center justify-between">
                <NuvioLogo size={26} showWordmark className="text-white" />
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-medium text-white/90">
                  {isAdminMode ? "Member Access" : "Admin Access"}
                </span>
              </div>

              <div className="relative space-y-4">
                <span
                  className={cn(
                    "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15",
                    isAdminMode ? "bg-white/10" : "bg-[#2383E2]/20"
                  )}
                >
                  {isAdminMode ? (
                    <Users className="h-5 w-5 text-[#7FB8E6]" />
                  ) : (
                    <Shield className="h-5 w-5 text-[#529CCA]" />
                  )}
                </span>

                <h2 className="text-[28px] font-bold tracking-[-0.025em] leading-[1.12]">
                  {isAdminMode
                    ? "Collaborate with your team."
                    : "Oversee every team & chat."}
                </h2>
                <p className="text-[13.5px] leading-relaxed text-white/70">
                  {isAdminMode
                    ? "Switch back to the Team Member portal to work inside your assigned tasks, group chats, docs, and focus habits."
                    : "Enter the Admin portal to assign 1–5 members per task, inspect every group chat, add or remove members, and rebalance workload."}
                </p>

                <ul className="space-y-2 pt-1 text-[12px] text-white/80">
                  {(isAdminMode
                    ? [
                        "Only shows task chats assigned to you",
                        "Subtasks, file attachments & live updates",
                        "Personal Habits, Goals & Focus Timer",
                      ]
                    : [
                        "Full oversight across all task group chats",
                        "Add / remove team members globally",
                        "Smart workload & flagged chat review",
                      ]
                  ).map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#529CCA]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMode(isAdminMode ? "member" : "admin")}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-[13px] font-semibold text-white transition-colors hover:bg-white hover:text-[#111111]"
                >
                  {isAdminMode ? (
                    <>
                      <ArrowLeft className="h-4 w-4" />
                      Team Member Login
                    </>
                  ) : (
                    <>
                      Admin Login
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <p
          className={cn(
            "mt-5 text-[11.5px] text-center",
            isDark ? "text-[#6E6E6E]" : "text-[#8A8A86]"
          )}
        >
          Synced with Supabase Postgres (`ap-south-1`). Demo role switcher ready for instant testing.
        </p>
      </section>
    </main>
  );
}
