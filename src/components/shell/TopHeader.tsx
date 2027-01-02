"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  CheckSquare,
  ChevronDown,
  ExternalLink,
  Flame,
  Home,
  Library,
  Link2,
  Lock,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PanelLeft,
  Rocket,
  RotateCcw,
  Share,
  Shield,
  Sparkles,
  Star,
  Target,
  Timer,
  Users,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { AvatarGroup } from "@/components/ui/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { NotificationsPopover } from "./NotificationsPopover";
import { cn, copyToClipboard } from "@/lib/utils";

export function TopHeader() {
  const theme = useWorkspaceStore((s) => s.theme);
  const toggleTheme = useWorkspaceStore((s) => s.toggleTheme);
  const auth = useWorkspaceStore((s) => s.auth);
  const logout = useWorkspaceStore((s) => s.logout);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const supabaseStatus = useWorkspaceStore((s) => s.supabaseStatus);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const activeView = useWorkspaceStore((s) => s.activeView);
  const activePageId = useWorkspaceStore((s) => s.activePageId);
  const pages = useWorkspaceStore((s) => s.pages);
  const sidebarOpen = useWorkspaceStore((s) => s.sidebarOpen);
  const toggleSidebar = useWorkspaceStore((s) => s.toggleSidebar);
  const sharePopoverOpen = useWorkspaceStore((s) => s.sharePopoverOpen);
  const setSharePopoverOpen = useWorkspaceStore((s) => s.setSharePopoverOpen);
  const togglePageFavorite = useWorkspaceStore((s) => s.togglePageFavorite);
  const sharedFavorite = useWorkspaceStore((s) => s.sharedFavorite);
  const toggleSharedFavorite = useWorkspaceStore((s) => s.toggleSharedFavorite);
  const meetingsFavorite = useWorkspaceStore((s) => s.meetingsFavorite);
  const toggleMeetingsFavorite = useWorkspaceStore((s) => s.toggleMeetingsFavorite);
  const shareMembers = useWorkspaceStore((s) => s.shareMembers);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [menuOpen, setMenuOpen] = useState(false);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];

  const isStarred =
    activeView === "editor"
      ? activePage?.favorite ?? false
      : activeView === "shared"
      ? sharedFavorite
      : activeView === "meetings"
      ? meetingsFavorite
      : false;

  function handleStar() {
    if (activeView === "editor" && activePage) {
      togglePageFavorite(activePage.id);
    } else if (activeView === "shared") {
      toggleSharedFavorite();
    } else if (activeView === "meetings") {
      toggleMeetingsFavorite();
    } else {
      pushToast("View bookmarked to favorites");
    }
  }

  async function handleCopyLink() {
    const url =
      typeof window !== "undefined" ? window.location.href : "https://nuvio.app";
    await copyToClipboard(url);
    pushToast("Link copied to clipboard");
  }

  function handleResetDemo() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("nuvio-workspace-v1");
      window.location.reload();
    }
  }

  const editedText =
    activeView === "editor"
      ? activePage?.updatedAt ?? "Edited 2m ago"
      : activeView === "shared"
      ? "Edited 2m ago"
      : null;

  return (
    <header className="relative flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-2.5 sm:px-3.5 text-[12.5px] text-[#9B9A97]">
      {/* Left breadcrumbs */}
      <div className="flex min-w-0 items-center gap-2">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="rounded p-1 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        )}

        {activeView === "home" && (
          <div className="flex min-w-0 items-center gap-2">
            {auth.role === "admin" ? (
              <span className="flex items-center gap-1.5 text-[#EBEBEB] font-medium whitespace-nowrap">
                <Shield className="h-3.5 w-3.5 text-[#529CCA]" />
                Home
                <span className="hidden sm:inline text-[#6E6E6E] font-normal">
                  • Admin &amp; Ops
                </span>
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5 text-[#EBEBEB] font-medium whitespace-nowrap">
                  <Home className="h-3.5 w-3.5 text-[#9B9A97]" />
                  Home
                </span>
                <span className="hidden sm:flex items-center gap-1 text-[#9B9A97]">
                  <Lock className="h-3 w-3" />
                  Private
                  <ChevronDown className="h-3 w-3" />
                </span>
              </>
            )}
          </div>
        )}

        {activeView === "editor" && activePage && (
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="flex items-center gap-1 text-[#9B9A97]">
              {activePage.section === "shared" ? (
                <Users className="h-3 w-3" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              {activePage.section === "shared" ? "Shared" : "Private"}
            </span>
            <span className="text-[#525252]">/</span>
            <span className="flex min-w-0 items-center gap-1.5 text-[#EBEBEB] font-medium">
              {activePage.id === "page-roadmap" ? (
                <Rocket className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
              ) : activePage.teamColor ? (
                <span
                  className="h-3 w-3 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: activePage.teamColor }}
                />
              ) : (
                <span className="text-[13px] leading-none">{activePage.icon}</span>
              )}
              <span className="truncate">{activePage.title}</span>
            </span>
          </div>
        )}

        {activeView === "chat" && (
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span className="text-[#EBEBEB] font-medium">Nuvio AI</span>
            <span className="text-[#525252]">/</span>
            <span className="flex items-center gap-1 text-[#EBEBEB]">
              New chat
              <ChevronDown className="h-3 w-3 text-[#6E6E6E]" />
            </span>
            <span className="ml-1 hidden sm:flex items-center gap-1 text-[#9B9A97]">
              <Lock className="h-3 w-3" />
              Private
            </span>
          </div>
        )}

        {activeView === "library" && (
          <div className="flex items-center gap-1.5">
            <Library className="h-3.5 w-3.5 text-[#529CCA]" />
            <span className="text-[#EBEBEB] font-medium">Library</span>
            <span className="text-[#525252]">/</span>
            <span className="flex items-center gap-1 text-[#9B9A97]">
              <Lock className="h-3 w-3" />
              Databases
              <ChevronDown className="h-3 w-3" />
            </span>
          </div>
        )}

        {activeView === "calendar" && (
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#529CCA]" />
            <span className="text-[#EBEBEB] font-medium">Calendar &amp; Upcoming Events</span>
          </div>
        )}

        {activeView === "shared" && (
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#9B9A97]" />
            <span>Shared</span>
            <span className="text-[#525252]">/</span>
            <span className="flex items-center gap-1.5 text-[#EBEBEB] font-medium">
              <Rocket className="h-3.5 w-3.5 text-[#E06C65]" />
              Q4 Product Launch
              <ChevronDown className="h-3 w-3 text-[#6E6E6E]" />
            </span>
          </div>
        )}

        {activeView === "meetings" && (
          <div className="flex items-center gap-1.5">
            <Mic className="h-3.5 w-3.5 text-[#529CCA]" />
            <span>Meetings</span>
            <span className="text-[#525252]">/</span>
            <span className="text-[#EBEBEB] font-medium">Live Notetaker</span>
            <span className="ml-1 hidden sm:flex items-center gap-1 text-[#9B9A97]">
              <Lock className="h-3 w-3" />
              Private
              <ChevronDown className="h-3 w-3" />
            </span>
          </div>
        )}

        {activeView === "habits" && (
          <div className="flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-[#D99B43]" />
            <span className="text-[#EBEBEB] font-medium">Habits</span>
          </div>
        )}

        {activeView === "analytics" && (
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5 text-[#529CCA]" />
            <span className="text-[#EBEBEB] font-medium">Analytics</span>
          </div>
        )}

        {activeView === "goals" && (
          <div className="flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-[#4DAB78]" />
            <span className="text-[#EBEBEB] font-medium">Goals</span>
          </div>
        )}

        {activeView === "timer" && (
          <div className="flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span className="text-[#EBEBEB] font-medium">Focus Timer</span>
          </div>
        )}

        {activeView === "tasks" && (
          <div className="flex min-w-0 items-center gap-1.5">
            <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[#2383E2]" />
            <span className="truncate text-[#EBEBEB] font-medium">Tasks &amp; Projects</span>
          </div>
        )}

        {activeView === "group-chats" && (
          <div className="flex min-w-0 items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#2383E2]" />
            <span className="truncate text-[#EBEBEB] font-medium">Task Group Chats</span>
          </div>
        )}

        {activeView === "admin" && (
          <div className="flex min-w-0 items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 shrink-0 text-[#529CCA]" />
            <span className="truncate text-[#EBEBEB] font-medium">Admin &amp; Ops</span>
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {editedText && (
          <span className="hidden md:inline text-[11.5px] text-[#6E6E6E] mr-1">
            {editedText}
          </span>
        )}

        {activeView === "shared" && (
          <div className="hidden sm:flex mr-1">
            <AvatarGroup
              members={shareMembers.slice(0, 3).map((m) => ({
                initials: m.initials,
                color: m.color,
                name: m.name,
              }))}
              extraCount={4}
              size="sm"
            />
          </div>
        )}

        {supabaseStatus === "synced" && (
          <span
            title="Live synced with Supabase Postgres (ap-south-1)"
            className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#1C3829] px-2 py-0.5 text-[10.5px] font-medium text-[#4DAB78]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#4DAB78]" />
            Supabase Live
          </span>
        )}

        <button
          type="button"
          onClick={() => setUpgradeModalOpen(true)}
          className={cn(
            "hidden sm:inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-semibold transition-colors",
            userPlan === "premium"
              ? "border-[#2383E2]/40 bg-[#1D2D3E] text-[#529CCA]"
              : "border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
          )}
        >
          <Sparkles className="h-3 w-3" />
          {userPlan === "premium" ? "Premium" : "Upgrade"}
        </button>

        <InstallAppButton variant="header-icon" />

        <NotificationsPopover />

        <ThemeToggle theme={theme} onToggle={toggleTheme} />

        <button
          type="button"
          onClick={() => setSharePopoverOpen(!sharePopoverOpen)}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] transition-colors"
        >
          <Share className="h-3.5 w-3.5 text-[#9B9A97]" />
          <span className="hidden sm:inline">Share</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          title="Copy link"
          aria-label="Copy link"
          className="hidden sm:inline-flex rounded p-1.5 hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
        >
          <Link2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleStar}
          title="Favorite"
          aria-label="Toggle favorite"
          className="rounded p-1.5 hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
        >
          <Star
            className={
              isStarred ? "h-3.5 w-3.5 fill-[#D99B43] text-[#D99B43]" : "h-3.5 w-3.5"
            }
          />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            title="More options"
            aria-label="More options"
            className="rounded p-1.5 hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-9 z-50 w-52 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl text-[12px]">
                <InstallAppButton
                  variant="menu"
                  onAction={() => setMenuOpen(false)}
                />
                <Link
                  href="/login"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[#EBEBEB] hover:bg-[#2F2F2F]"
                >
                  <Users className="h-3.5 w-3.5 text-[#529CCA]" />
                  Sign out ({auth.role === "admin" ? "Admin" : "Member"})
                </Link>
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[#EBEBEB] hover:bg-[#2F2F2F]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#9B9A97]" />
                  Public landing page
                </Link>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[#E06C65] hover:bg-[#2F2F2F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset workspace demo data
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
