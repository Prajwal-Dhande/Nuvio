"use client";

import Link from "next/link";
import {
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileText,
  Flame,
  Home,
  LayoutGrid,
  Library,
  ListTodo,
  LogOut,
  Mail,
  MessageCirclePlus,
  MessageSquare,
  Mic,
  PanelLeft,
  Plus,
  Rocket,
  Search,
  Shield,
  SquarePen,
  Target,
  Timer,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { getLevelInfo } from "@/lib/productivity";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/Checkbox";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { MiniCalendar } from "./MiniCalendar";

export function Sidebar() {
  const activeView = useWorkspaceStore((s) => s.activeView);
  const activePageId = useWorkspaceStore((s) => s.activePageId);
  const sidebarOpen = useWorkspaceStore((s) => s.sidebarOpen);
  const sharedExpanded = useWorkspaceStore((s) => s.sharedExpanded);
  const pages = useWorkspaceStore((s) => s.pages);
  const notetakerSteps = useWorkspaceStore((s) => s.notetakerSteps);
  const xp = useWorkspaceStore((s) => s.xp);
  const auth = useWorkspaceStore((s) => s.auth);
  const logout = useWorkspaceStore((s) => s.logout);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const levelInfo = getLevelInfo(xp);
  const isAdmin = auth.role === "admin";
  const myTasks = isAdmin
    ? platformTasks
    : platformTasks.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (m) => m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
        )
      );
  const visibleChatCount = myTasks.length;
  const openTaskCount = myTasks.filter((t) => t.status !== "Done").length;

  const setViewRaw = useWorkspaceStore((s) => s.setView);
  const toggleSidebar = useWorkspaceStore((s) => s.toggleSidebar);
  const setSidebarOpen = useWorkspaceStore((s) => s.setSidebarOpen);
  const toggleSharedExpanded = useWorkspaceStore((s) => s.toggleSharedExpanded);
  const setCommandPaletteOpen = useWorkspaceStore((s) => s.setCommandPaletteOpen);
  const createPageRaw = useWorkspaceStore((s) => s.createPage);
  const toggleNotetakerStep = useWorkspaceStore((s) => s.toggleNotetakerStep);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  function closeOnMobile() {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }

  function setView(view: Parameters<typeof setViewRaw>[0], pageId?: string) {
    setViewRaw(view, pageId);
    closeOnMobile();
  }

  function createPage(title?: string, icon?: string) {
    const id = createPageRaw(title, icon);
    closeOnMobile();
    return id;
  }

  if (!sidebarOpen) return null;

  const sharedTeamspaces = pages.filter((p) => p.section === "shared");
  const privatePages = pages.filter((p) => p.section === "private");

  return (
    <>
      {/* Mobile drawer backdrop */}
      <div
        className="fixed inset-0 z-[65] bg-black/50 md:hidden"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className="fixed inset-y-0 left-0 z-[70] flex h-full w-[270px] max-w-[84vw] shrink-0 flex-col justify-between border-r border-white/[0.08] bg-[#202020] text-[#9B9A97] shadow-2xl select-none md:static md:z-auto md:w-[240px] md:max-w-none md:shadow-none">
      {/* Top scrollable region */}
      <div className="flex flex-1 flex-col overflow-y-auto ws-scroll px-2 pt-2.5 pb-2">
        {/* Top utility icons row */}
        <div className="mb-2 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => pushToast("Inbox is all caught up")}
              title="Inbox"
              aria-label="Inbox"
              className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
            >
              <Mail className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => createPage("Untitled", "📄")}
              title="New page"
              aria-label="New page"
              className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search or ask trigger */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="mb-2 flex h-8 w-full items-center justify-between rounded-md border border-white/[0.08] bg-[#1C1C1C] px-2.5 text-[12.5px] text-[#9B9A97] hover:bg-[#262626] hover:text-[#EBEBEB] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-[#6E6E6E]" />
            <span>Search or ask</span>
          </span>
          <span className="rounded bg-[#2A2A2A] px-1 py-0.5 text-[10px] text-[#6E6E6E]">
            Ctrl+K
          </span>
        </button>

        {/* Primary nav */}
        <nav className="space-y-0.5">
          <div
            onClick={() => setView("home")}
            className={cn(
              "group flex h-8 cursor-pointer items-center justify-between rounded-md px-2 text-[13px] transition-colors",
              activeView === "home"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <span className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Home
            </span>
            <span className="flex items-center gap-1 opacity-70">
              <MessageCirclePlus
                className="h-3.5 w-3.5 hover:text-[#EBEBEB]"
                onClick={(e) => {
                  e.stopPropagation();
                  setView("chat");
                }}
              />
              <Calendar
                className="h-3.5 w-3.5 hover:text-[#EBEBEB]"
                onClick={(e) => {
                  e.stopPropagation();
                  setView("calendar");
                }}
              />
            </span>
          </div>

          <button
            type="button"
            onClick={() => setView("editor", "page-roadmap")}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
              activeView === "editor" && !["page-welcome", "page-todo"].includes(activePageId)
                ? "text-[#EBEBEB] hover:bg-[#2A2A2A]"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <SquarePen className="h-4 w-4" />
            New page
          </button>

          <button
            type="button"
            onClick={() => setView("chat")}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
              activeView === "chat"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <MessageCirclePlus className="h-4 w-4" />
            New chat
          </button>

          <button
            type="button"
            onClick={() => setView("library")}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
              activeView === "library"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <Library className="h-4 w-4" />
            Library
          </button>

          <button
            type="button"
            onClick={() => setView("tasks")}
            className={cn(
              "flex h-8 w-full items-center justify-between rounded-md px-2 text-[13px] transition-colors",
              activeView === "tasks"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <span className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4" />
              Tasks &amp; Projects
            </span>
            <span className="rounded bg-[#2A2A2A] px-1.5 py-0.5 text-[10px] text-[#9B9A97]">
              {openTaskCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setView("group-chats")}
            className={cn(
              "flex h-8 w-full items-center justify-between rounded-md px-2 text-[13px] transition-colors",
              activeView === "group-chats"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Group Chats
            </span>
            <span className="rounded bg-[#1D2D3E] px-1.5 py-0.5 text-[10px] font-medium text-[#529CCA]">
              {visibleChatCount}
            </span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setView("admin")}
              className={cn(
                "flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
                activeView === "admin"
                  ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                  : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
              )}
            >
              <Shield className="h-4 w-4" />
              Admin &amp; Ops
            </button>
          )}
        </nav>

        {/* Productivity Tracker (Habits, Analytics, Goals, Timer) */}
        <div className="mt-4">
          <div className="px-2 pb-1 text-[11px] font-medium text-[#6E6E6E]">
            Focus &amp; Habits
          </div>
          <nav className="space-y-0.5">
            {(
              [
                { id: "habits", label: "Habits", key: "H", icon: Flame },
                { id: "analytics", label: "Analytics", key: "A", icon: BarChart3 },
                { id: "goals", label: "Goals", key: "G", icon: Target },
                { id: "timer", label: "Timer", key: "T", icon: Timer },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={cn(
                    "flex h-7 w-full items-center justify-between rounded-md px-2 text-[12.5px] transition-colors",
                    isActive
                      ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                      : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5",
                        isActive ? "text-[#2383E2]" : "text-[#9B9A97]"
                      )}
                    />
                    {item.label}
                  </span>
                  <span className="rounded bg-[#2A2A2A] px-1 py-0.5 text-[9.5px] text-[#6E6E6E]">
                    {item.key}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Upcoming events + Mini Calendar */}
        <div className="mt-4">
          <div className="px-2 pb-1 text-[11px] font-medium text-[#6E6E6E]">
            Upcoming events
          </div>
          <button
            type="button"
            onClick={() => setView("calendar")}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors",
              activeView === "calendar"
                ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
            )}
          >
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#2383E2] text-[8.5px] font-bold text-white leading-none">
              31
            </span>
            <span className="truncate">
              {activeView === "calendar" ? "Upcoming events" : "Connect your calendar"}
            </span>
          </button>
          {activeView === "calendar" && <MiniCalendar />}
        </div>

        {/* Shared teamspaces */}
        <div className="mt-4">
          <button
            type="button"
            onClick={toggleSharedExpanded}
            className="flex w-full items-center gap-1 px-2 pb-1 text-[11px] font-medium text-[#6E6E6E] hover:text-[#9B9A97]"
          >
            <span>Shared</span>
            {sharedExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>

          {sharedExpanded && (
            <div className="space-y-0.5">
              {sharedTeamspaces.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => setView("editor", team.id)}
                  className={cn(
                    "flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12.5px] transition-colors",
                    activeView === "editor" && activePageId === team.id
                      ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                      : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: team.teamColor ?? "#2563EB" }}
                  />
                  <span className="truncate">{team.title}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setView("shared")}
                className={cn(
                  "flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12.5px] transition-colors",
                  activeView === "shared"
                    ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                    : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
                )}
              >
                <Rocket className="h-3.5 w-3.5 shrink-0 text-[#E06C65]" />
                <span className="truncate">Q4 Product Launch</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setView("shared")}
            className="mt-0.5 flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12.5px] text-[#9B9A97] hover:bg-[#2A2A2A] hover:text-[#EBEBEB] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Start collaborating</span>
          </button>
        </div>

        {/* Private pages */}
        <div className="mt-4">
          <div className="px-2 pb-1 text-[11px] font-medium text-[#6E6E6E]">
            Private
          </div>
          <div className="space-y-0.5">
            {privatePages.map((page) => {
              const isSelected = activeView === "editor" && activePageId === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setView("editor", page.id)}
                  className={cn(
                    "flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12.5px] transition-colors",
                    isSelected
                      ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                      : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
                  )}
                >
                  {page.id === "page-roadmap" ? (
                    <Rocket className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  ) : page.id === "page-todo" ? (
                    <ListTodo className="h-3.5 w-3.5 shrink-0 text-[#4DAB78]" />
                  ) : page.id === "page-welcome" ? (
                    <span className="text-[13px] leading-none">{page.icon}</span>
                  ) : (
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#9B9A97]" />
                  )}
                  <span className="truncate">{page.title}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setView("meetings")}
              className={cn(
                "flex h-7 w-full items-center gap-2 rounded-md px-2 text-[12.5px] transition-colors",
                activeView === "meetings"
                  ? "bg-[#2F2F2F] text-[#EBEBEB] font-medium"
                  : "hover:bg-[#2A2A2A] hover:text-[#EBEBEB]"
              )}
            >
              <Mic className="h-3.5 w-3.5 shrink-0 text-[#529CCA]" />
              <span className="truncate">Meetings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom pinned XP Card + Notetaker card + Footer */}
      <div className="shrink-0 px-2 pb-2 pt-1 space-y-2">
        <button
          type="button"
          onClick={() => setView("habits")}
          className="w-full rounded-lg border border-white/[0.08] bg-[#242424] p-2.5 text-left hover:bg-[#2A2A2A] transition-colors"
        >
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="font-semibold uppercase tracking-wider text-[#EBEBEB]">
              Level {levelInfo.level}
            </span>
            <span className="text-[#9B9A97]">
              {levelInfo.currentXp}/{levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
            <div
              className="h-full rounded-full bg-[#2383E2] transition-all duration-300"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </button>

        <div className="rounded-lg border border-white/[0.08] bg-[#242424] p-2.5">
          <button
            type="button"
            onClick={() => setView("meetings")}
            className="mb-2 block text-left text-[11.5px] font-medium text-[#EBEBEB] hover:text-white"
          >
            Set up your Notetaker
          </button>
          <div className="space-y-1.5">
            {notetakerSteps.map((step) => (
              <div
                key={step.id}
                onClick={() => toggleNotetakerStep(step.id)}
                className="flex cursor-pointer items-center gap-2 text-[11.5px]"
              >
                <Checkbox
                  variant="circle"
                  checked={step.completed}
                  onChange={() => toggleNotetakerStep(step.id)}
                  ariaLabel={step.label}
                />
                <span
                  className={cn(
                    "truncate transition-colors",
                    step.completed
                      ? "line-through text-[#6E6E6E]"
                      : "text-[#9B9A97] hover:text-[#EBEBEB]"
                  )}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Workspace footer switcher */}
        <div className="flex h-8 items-center justify-between px-1.5">
          <Link
            href="/login"
            title="Switch account or role"
            className="flex min-w-0 items-center gap-2 text-[12px] font-medium text-[#EBEBEB] hover:text-white"
          >
            <NuvioLogo size={16} className="text-[#EBEBEB]" />
            <span className="truncate">{auth.user.name}</span>
            <span
              className={cn(
                "shrink-0 rounded px-1 py-0.5 text-[9px] font-semibold uppercase",
                isAdmin
                  ? "bg-[#2383E2] text-white"
                  : "bg-[#1C3829] text-[#4DAB78]"
              )}
            >
              {isAdmin ? "Admin" : "Member"}
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1 text-[#6E6E6E]">
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase transition-colors",
                userPlan === "premium"
                  ? "bg-[#1D2D3E] text-[#529CCA]"
                  : "bg-[#2A2A2A] text-[#9B9A97] hover:text-[#EBEBEB]"
              )}
            >
              {userPlan === "premium" ? "PRO" : "FREE"}
            </button>
            <Link
              href="/login"
              onClick={() => logout()}
              title="Sign out"
              aria-label="Sign out"
              className="rounded p-1 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
