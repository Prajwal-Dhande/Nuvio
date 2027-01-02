"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { subscribeSupabaseChanges } from "@/lib/supabaseSync";
import { Sidebar } from "./Sidebar";
import { TopHeader } from "./TopHeader";
import { SharePopover } from "./SharePopover";
import { CommandPalette } from "./CommandPalette";
import { AskAIPill } from "./AskAIPill";
import { BackupModal } from "./BackupModal";
import { FreeAdBanner } from "./FreeAdBanner";
import { GuestBanner } from "./GuestBanner";
import { MobileBottomNav } from "./MobileBottomNav";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import { ToastHost } from "./Toast";
import { UpgradeModal } from "./UpgradeModal";
import { HomeView } from "@/components/views/HomeView";
import { EditorView } from "@/components/views/EditorView";
import { ChatView } from "@/components/views/ChatView";
import { LibraryView } from "@/components/views/LibraryView";
import { CalendarView } from "@/components/views/CalendarView";
import { SharedView } from "@/components/views/SharedView";
import { MeetingsView } from "@/components/views/MeetingsView";
import { HabitsView } from "@/components/views/HabitsView";
import { AnalyticsView } from "@/components/views/AnalyticsView";
import { GoalsView } from "@/components/views/GoalsView";
import { TimerView } from "@/components/views/TimerView";
import { TasksHubView } from "@/components/views/TasksHubView";
import { GroupChatsView } from "@/components/views/GroupChatsView";
import { AdminView } from "@/components/views/AdminView";

import { cn } from "@/lib/utils";

export function WorkspaceShell() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);

  const isAuthenticated = useWorkspaceStore((s) => s.isAuthenticated);
  const auth = useWorkspaceStore((s) => s.auth);
  const theme = useWorkspaceStore((s) => s.theme);
  const activeView = useWorkspaceStore((s) => s.activeView);
  const commandPaletteOpen = useWorkspaceStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useWorkspaceStore((s) => s.setCommandPaletteOpen);
  const aiDrawerOpen = useWorkspaceStore((s) => s.aiDrawerOpen);
  const setAIDrawerOpen = useWorkspaceStore((s) => s.setAIDrawerOpen);
  const sharePopoverOpen = useWorkspaceStore((s) => s.sharePopoverOpen);
  const setSharePopoverOpen = useWorkspaceStore((s) => s.setSharePopoverOpen);
  const setSidebarOpen = useWorkspaceStore((s) => s.setSidebarOpen);
  const setView = useWorkspaceStore((s) => s.setView);
  const hydrateFromSupabase = useWorkspaceStore((s) => s.hydrateFromSupabase);
  const pushWorkspaceDocsToSupabase = useWorkspaceStore(
    (s) => s.pushWorkspaceDocsToSupabase
  );

  useEffect(() => {
    setHydrated(true);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, [setSidebarOpen]);

  // Redirect unauthenticated visitors to /login instead of auto-entering as Admin
  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

  // Initial Supabase load + live Realtime subscription across tabs/devices
  useEffect(() => {
    if (!hydrated || !isAuthenticated) return;
    hydrateFromSupabase();
    const unsubscribe = subscribeSupabaseChanges(() => {
      hydrateFromSupabase();
    });
    return unsubscribe;
  }, [hydrated, isAuthenticated, hydrateFromSupabase]);

  // Sync secondary shared & per-user workspace docs to Supabase
  const pages = useWorkspaceStore((s) => s.pages);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);
  const habits = useWorkspaceStore((s) => s.habits);
  const habitLogs = useWorkspaceStore((s) => s.habitLogs);
  const reminders = useWorkspaceStore((s) => s.reminders);
  const goals = useWorkspaceStore((s) => s.goals);
  const focusSessions = useWorkspaceStore((s) => s.focusSessions);
  const xp = useWorkspaceStore((s) => s.xp);
  const notifications = useWorkspaceStore((s) => s.notifications);
  const notetakerSteps = useWorkspaceStore((s) => s.notetakerSteps);
  const libraryItems = useWorkspaceStore((s) => s.libraryItems);
  const customLibraryViews = useWorkspaceStore((s) => s.customLibraryViews);
  const chatMessages = useWorkspaceStore((s) => s.chatMessages);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const meetingActions = useWorkspaceStore((s) => s.meetingActions);
  const discussionNotes = useWorkspaceStore((s) => s.discussionNotes);
  const transcript = useWorkspaceStore((s) => s.transcript);
  const supabaseStatus = useWorkspaceStore((s) => s.supabaseStatus);

  useEffect(() => {
    if (!hydrated || supabaseStatus !== "synced") return;
    pushWorkspaceDocsToSupabase();
  }, [
    hydrated,
    supabaseStatus,
    auth.email,
    pages,
    homeTasks,
    habits,
    habitLogs,
    reminders,
    goals,
    focusSessions,
    xp,
    notifications,
    notetakerSteps,
    libraryItems,
    customLibraryViews,
    chatMessages,
    calendarEvents,
    meetingActions,
    discussionNotes,
    transcript,
    pushWorkspaceDocsToSupabase,
  ]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        if (activeView !== "chat") {
          setAIDrawerOpen(!aiDrawerOpen);
        }
      } else if (e.key === "Escape" && sharePopoverOpen) {
        setSharePopoverOpen(false);
      } else if (!mod && !e.altKey && !e.shiftKey && !commandPaletteOpen) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        const isEditable =
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          (e.target as HTMLElement | null)?.isContentEditable;
        if (!isEditable) {
          const k = e.key.toLowerCase();
          if (k === "h") setView("habits");
          else if (k === "a") setView("analytics");
          else if (k === "g") setView("goals");
          else if (k === "t") setView("timer");
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeView, commandPaletteOpen, setCommandPaletteOpen, aiDrawerOpen, setAIDrawerOpen, sharePopoverOpen, setSharePopoverOpen, setView]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#191919] text-[13px] text-[#9B9A97]">
        {!hydrated ? "Loading workspace..." : "Redirecting to sign in..."}
      </div>
    );
  }

  return (
    <div
      data-ws-theme={theme}
      className={cn(
        "flex h-[100dvh] w-full overflow-hidden bg-[#191919] text-[#EBEBEB] transition-colors duration-150",
        theme === "light" && "ws-theme-light"
      )}
      onClick={() => {
        if (sharePopoverOpen) setSharePopoverOpen(false);
      }}
    >
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <GuestBanner />
        <TopHeader />

        <main className="relative flex-1 overflow-hidden bg-[#191919]">
          {activeView === "home" &&
            (auth.role === "admin" ? <AdminView /> : <HomeView />)}
          {activeView === "editor" && <EditorView />}
          {activeView === "chat" && <ChatView />}
          {activeView === "library" && <LibraryView />}
          {activeView === "calendar" && <CalendarView />}
          {activeView === "shared" && <SharedView />}
          {activeView === "meetings" && <MeetingsView />}
          {activeView === "habits" && <HabitsView />}
          {activeView === "analytics" && <AnalyticsView />}
          {activeView === "goals" && <GoalsView />}
          {activeView === "timer" && <TimerView />}
          {activeView === "tasks" && <TasksHubView />}
          {activeView === "group-chats" && <GroupChatsView />}
          {activeView === "admin" &&
            (auth.role === "admin" ? (
              <AdminView />
            ) : (
              <HomeView />
            ))}
        </main>

        <MobileBottomNav />
        <FreeAdBanner />
      </div>

      <TaskDetailDrawer />
      <SharePopover />
      <CommandPalette />
      <BackupModal />
      <UpgradeModal />
      <AskAIPill />
      <ToastHost />
    </div>
  );
}
