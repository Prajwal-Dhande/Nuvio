"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  AppNotification,
  AuthSession,
  BlockType,
  CalendarEvent,
  CalendarViewMode,
  ChatMessage,
  CrossFunctionalItem,
  EditorBlock,
  FocusSession,
  GoalItem,
  HabitItem,
  HomeTask,
  LibraryItem,
  LibraryStatus,
  LibraryTemplate,
  LibraryViewTab,
  MeetingActionItem,
  NotetakerStep,
  PlatformTask,
  PriorityLevel,
  ProjectItem,
  RecentlyVisitedCard,
  RecurringCadence,
  ReminderItem,
  ShareMember,
  SharedMilestone,
  TaskAttachment,
  TaskChatMessage,
  TaskStatus,
  TeamMember,
  ThreadComment,
  ToastMessage,
  TranscriptEntry,
  UserPlan,
  UserRole,
  WhatsAppLog,
  WhatsAppRules,
  WorkflowRule,
  WorkspacePage,
  WorkspaceTheme,
  WorkspaceView,
} from "./types";
import {
  INITIAL_ARCHIVED_ITEMS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CROSS_FUNCTIONAL,
  INITIAL_DISCUSSION_NOTES,
  INITIAL_FOCUS_SESSIONS,
  INITIAL_GOALS,
  INITIAL_HABIT_LOGS,
  INITIAL_HABITS,
  INITIAL_HOME_TASKS,
  INITIAL_LIBRARY_ITEMS,
  INITIAL_MEETING_ACTIONS,
  INITIAL_NOTETAKER_STEPS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAGES,
  INITIAL_PLATFORM_TASKS,
  INITIAL_PROJECTS,
  INITIAL_RECENTLY_VISITED,
  INITIAL_REMINDERS,
  INITIAL_SHARE_MEMBERS,
  INITIAL_SHARED_MILESTONES,
  INITIAL_THREAD_COMMENTS,
  INITIAL_TRANSCRIPT,
  INITIAL_WHATSAPP_LOGS,
  INITIAL_WHATSAPP_RULES,
  INITIAL_WORKFLOWS,
  TEAM_MEMBERS,
} from "./seed";
import { generateId } from "@/lib/utils";
import { toDateKey } from "@/lib/productivity";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  fetchSupabaseSnapshot,
  syncAddTeamMember,
  syncDeleteMessage,
  syncDeleteTask,
  syncRemoveTeamMember,
  syncUpsertMessage,
  syncUpsertProject,
  syncUpsertTask,
  syncUpsertTaskWithMessages,
  syncWorkspaceDocsDebounced,
} from "@/lib/supabaseSync";

let lastRemoteHydrateAt = 0;

const LEGACY_DUMMY_TASK_IDS = new Set([
  "pt-1",
  "pt-2",
  "pt-3",
  "pt-4",
  "pt-5",
  "pt-6",
  "pt-7",
]);
const LEGACY_DUMMY_MEMBER_NAMES = new Set([
  "Sarah C.",
  "Rahul M.",
  "Priya S.",
  "Alex K.",
]);
const LEGACY_MEETING_ACTION_IDS = new Set(["ma-1", "ma-2", "ma-3", "ma-4", "ma-5"]);
const LEGACY_TRANSCRIPT_IDS = new Set(["tr-1", "tr-2", "tr-3", "tr-4", "tr-5", "tr-6"]);
const LEGACY_DISCUSSION_NOTES = new Set([
  "Alex reviewed sprint goals and timeline for the Meetings Hub release.",
  "Priya confirmed WebRTC audio stream separation is stable with <1% packet loss.",
  "Dan presented initial feedback from early internal user testing.",
  "Sarah requested final staging build by tomorrow morning to kick off regression runs.",
]);
const LEGACY_HOME_TASK_IDS = new Set([
  "task-1",
  "task-2",
  "task-3",
  "task-4",
  "task-5",
]);
const LEGACY_CHAT_MSG_IDS = new Set(["msg-1", "msg-2"]);
const LEGACY_LIBRARY_ITEM_IDS = new Set([
  "lib-1",
  "lib-2",
  "lib-3",
  "lib-4",
  "lib-5",
  "lib-6",
  "lib-7",
  "lib-8",
  "lib-arch-1",
  "lib-arch-2",
]);

function formatLibraryDates(isoDate?: string): {
  isoDueDate: string;
  dueDate: string;
  shortDue: string;
} {
  const now = new Date();
  const safeIso =
    isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
      ? isoDate
      : toDateKey(now);
  const [y, m, d] = safeIso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    isoDueDate: safeIso,
    dueDate: dt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    shortDue: dt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  };
}

function sameMemberName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function stripAdminFromAssignees(
  list: TeamMember[],
  roster: TeamMember[]
): TeamMember[] {
  const unique: TeamMember[] = [];
  for (const m of list) {
    if (m.role === "Admin") continue;
    if (!unique.some((u) => sameMemberName(u.name, m.name))) {
      unique.push(m);
    }
  }
  if (unique.length === 0) {
    const firstMember = roster.find((m) => m.role !== "Admin");
    if (firstMember) unique.push(firstMember);
  }
  return unique;
}
import {
  buildWorkspaceAIReply,
  buildWorkspaceContextSummary,
  WorkspaceAIContext,
} from "@/lib/aiResponder";

interface WorkspaceState {
  // Navigation & shell UI
  theme: WorkspaceTheme;
  activeView: WorkspaceView;
  activePageId: string;
  sidebarOpen: boolean;
  sharedExpanded: boolean;
  sharePopoverOpen: boolean;
  commandPaletteOpen: boolean;
  aiDrawerOpen: boolean;
  guestBannerDismissed: boolean;
  backupModalOpen: boolean;
  upgradeModalOpen: boolean;
  userPlan: UserPlan;
  isAuthenticated: boolean;
  auth: AuthSession;
  supabaseStatus: "local" | "connecting" | "synced" | "error";
  toasts: ToastMessage[];

  // Task Management Platform modules
  teamMembers: TeamMember[];
  projects: ProjectItem[];
  platformTasks: PlatformTask[];
  activeTaskId: string | null;
  activeGroupChatTaskId: string;
  whatsappRules: WhatsAppRules;
  whatsappLogs: WhatsAppLog[];
  workflows: WorkflowRule[];
  notifications: AppNotification[];

  // Productivity: Habits, XP, Reminders, Goals, Focus Timer
  xp: number;
  habits: HabitItem[];
  habitLogs: Record<string, string[]>;
  reminders: ReminderItem[];
  goals: GoalItem[];
  focusSessions: FocusSession[];

  // Shared global workspace data
  pages: WorkspacePage[];
  recentlyVisited: RecentlyVisitedCard[];
  notetakerSteps: NotetakerStep[];
  homeTasks: HomeTask[];
  calendarEvents: CalendarEvent[];
  selectedEventId: string;
  calendarViewMode: CalendarViewMode;
  selectedCalendarDay: number; // day of month in March 2026 (1..31)
  calendarMonthOffset: number; // 0 = March 2026

  // Chat
  chatMessages: ChatMessage[];
  chatSourceFilter: "All sources" | "Docs" | "Meetings" | "Tasks";
  aiLoading: boolean;
  aiProviderLabel: string | null;

  // Library
  libraryItems: LibraryItem[];
  libraryTab: LibraryViewTab;
  customLibraryViews: string[];

  // Shared page & collaboration
  sharedMilestones: SharedMilestone[];
  crossFunctionalItems: CrossFunctionalItem[];
  threadComments: ThreadComment[];
  shareMembers: ShareMember[];
  shareToWeb: boolean;
  sharedFavorite: boolean;

  // Meetings & Notetaker
  meetingActions: MeetingActionItem[];
  discussionNotes: string[];
  transcript: TranscriptEntry[];
  meetingsFavorite: boolean;

  // Actions
  setTheme: (theme: WorkspaceTheme) => void;
  toggleTheme: () => void;
  setView: (view: WorkspaceView, pageId?: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSharedExpanded: () => void;
  setSharePopoverOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setAIDrawerOpen: (open: boolean) => void;
  dismissGuestBanner: () => void;
  setBackupModalOpen: (open: boolean) => void;
  setUpgradeModalOpen: (open: boolean) => void;
  setUserPlan: (plan: UserPlan) => void;
  loginAs: (role: UserRole, user: TeamMember, email: string) => void;
  logout: () => void;
  hydrateFromSupabase: () => Promise<void>;
  pushWorkspaceDocsToSupabase: () => void;
  pushToast: (message: string) => void;
  dismissToast: (id: string) => void;

  // Task platform actions
  setActiveTaskId: (id: string | null) => void;
  setActiveGroupChatTaskId: (id: string) => void;
  addTeamMember: (name: string, role?: string) => TeamMember | null;
  removeTeamMember: (name: string) => void;
  addProject: (name: string, color?: string) => void;
  addPlatformTask: (input: {
    title: string;
    description?: string;
    projectId: string;
    status?: TaskStatus;
    priority?: PriorityLevel;
    assignee?: TeamMember;
    assignees?: TeamMember[];
    dueDate?: string;
    recurring?: RecurringCadence;
    subtasks?: string[];
  }) => string;
  updatePlatformTask: (id: string, patch: Partial<PlatformTask>) => void;
  toggleTaskAssignee: (taskId: string, member: TeamMember) => void;
  deleteTaskChatMessage: (taskId: string, messageId: string) => void;
  deletePlatformTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addTaskAttachment: (taskId: string, att: Omit<TaskAttachment, "id" | "uploadedAt">) => void;
  removeTaskAttachment: (taskId: string, attId: string) => void;
  addTaskChatMessage: (
    taskId: string,
    msg: Omit<TaskChatMessage, "id" | "time">
  ) => void;
  toggleFlagMessage: (taskId: string, messageId: string) => void;
  markMessageReviewed: (taskId: string, messageId: string) => void;
  generateTaskChatSummary: (taskId: string) => void;
  rebalanceWorkload: () => void;
  updateWhatsAppRules: (patch: Partial<WhatsAppRules>) => void;
  sendWhatsAppAlert: (recipient: string, message: string, trigger: string) => void;
  toggleWorkflow: (id: string) => void;
  addWorkflow: (name: string, trigger: string, action: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (n: Omit<AppNotification, "id" | "time" | "read">) => void;

  // Productivity actions
  toggleHabitForDate: (habitId: string, dateKey?: string) => void;
  addHabit: (input: {
    title: string;
    category: HabitItem["category"];
    frequency: HabitItem["frequency"];
    xpReward?: number;
    goalId?: string;
  }) => void;
  deleteHabit: (id: string) => void;
  toggleReminder: (id: string) => void;
  addReminder: (title: string, time: string) => void;
  deleteReminder: (id: string) => void;
  addGoal: (input: {
    title: string;
    description: string;
    targetDate: string;
    accent: GoalItem["accent"];
  }) => void;
  deleteGoal: (id: string) => void;
  logFocusSession: (label: string, minutes: number) => void;

  // Onboarding Notetaker steps
  toggleNotetakerStep: (id: string) => void;

  // Home tasks
  toggleHomeTask: (id: string) => void;
  addHomeTask: (title: string, priority?: PriorityLevel) => void;
  deleteHomeTask: (id: string) => void;

  // Pages & block editor
  createPage: (title?: string, icon?: string, blocks?: EditorBlock[]) => string;
  createPageFromTemplate: (tpl: LibraryTemplate) => void;
  updatePageTitle: (pageId: string, title: string) => void;
  togglePageFavorite: (pageId: string) => void;
  updateBlock: (pageId: string, blockId: string, patch: Partial<EditorBlock>) => void;
  insertBlockAfter: (pageId: string, afterBlockId: string | null, type: BlockType, content?: string) => string;
  deleteBlock: (pageId: string, blockId: string) => void;

  // Chat
  setChatSourceFilter: (filter: "All sources" | "Docs" | "Meetings" | "Tasks") => void;
  sendChatMessage: (prompt: string) => void;
  clearChatMessages: () => void;
  toggleChatReaction: (msgId: string, reaction: "up" | "down") => void;
  regenerateLastReply: () => void;

  // Library
  setLibraryTab: (tab: LibraryViewTab) => void;
  addCustomLibraryView: (name: string) => void;
  deleteCustomLibraryView: (name: string) => void;
  addLibraryItem: (
    nameOrInput:
      | string
      | {
          name: string;
          icon?: string;
          status?: LibraryStatus;
          priority?: PriorityLevel;
          ownerName?: string;
          isoDueDate?: string;
          tags?: string[];
          notes?: string;
          link?: string;
        },
    status?: LibraryStatus,
    priority?: PriorityLevel
  ) => void;
  updateLibraryItem: (
    id: string,
    patch: Partial<
      Pick<
        LibraryItem,
        "name" | "icon" | "status" | "priority" | "tags" | "notes" | "link" | "isoDueDate"
      >
    > & { ownerName?: string }
  ) => void;
  deleteLibraryItem: (id: string) => void;
  clearLibraryArchive: () => void;
  cycleLibraryStatus: (id: string) => void;
  setLibraryStatus: (id: string, status: LibraryStatus) => void;
  cycleLibraryPriority: (id: string) => void;
  archiveLibraryItem: (id: string) => void;
  restoreLibraryItem: (id: string) => void;

  // Calendar
  setSelectedEventId: (id: string) => void;
  setCalendarViewMode: (mode: CalendarViewMode) => void;
  setSelectedCalendarDay: (day: number) => void;
  stepCalendarMonth: (delta: number) => void;
  addCalendarEvent: (input: {
    title: string;
    date?: string;
    dayIndex?: number;
    startHour: number;
    durationHours: number;
    location: string;
    color: CalendarEvent["color"];
    tag: string;
    meetingUrl?: string;
    agenda?: string[];
  }) => string;
  deleteCalendarEvent: (id: string) => void;

  // Shared collaboration
  toggleSharedMilestone: (id: string) => void;
  toggleSharedFavorite: () => void;
  toggleCommentReaction: (commentId: string, emoji: string) => void;
  addThreadReply: (text: string) => void;
  inviteShareMember: (emailOrName: string) => void;
  updateShareMemberRole: (id: string, role: ShareMember["role"]) => void;
  toggleShareToWeb: () => void;
  cycleCrossFunctionalStatus: (id: string) => void;

  // Meetings
  toggleMeetingAction: (id: string) => void;
  addMeetingAction: (text: string, owner?: string, team?: MeetingActionItem["team"]) => void;
  deleteMeetingAction: (id: string) => void;
  addDiscussionNote: (text: string) => void;
  deleteDiscussionNote: (index: number) => void;
  addTranscriptEntry: (entry: Omit<TranscriptEntry, "id">) => void;
  clearTranscript: () => void;
  toggleMeetingsFavorite: () => void;
}

const STATUS_CYCLE: LibraryStatus[] = [
  "Design",
  "In Progress",
  "In Review",
  "Done",
  "Blocked",
];

const PRIORITY_CYCLE: PriorityLevel[] = ["Low", "Medium", "High"];

const CF_STATUS_CYCLE: CrossFunctionalItem["status"][] = [
  "Planned",
  "In Progress",
  "In Review",
  "Completed",
];

const DAY_LABELS = [
  "Monday, March 16",
  "Tuesday, March 17",
  "Wednesday, March 18",
  "Thursday, March 19",
  "Friday, March 20",
];

function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const period = whole >= 12 ? "PM" : "AM";
  const display = whole % 12 === 0 ? 12 : whole % 12;
  return `${display}:${String(mins).padStart(2, "0")} ${period}`;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      activeView: "home",
      activePageId: "page-roadmap",
      sidebarOpen: true,
      sharedExpanded: true,
      sharePopoverOpen: false,
      commandPaletteOpen: false,
      aiDrawerOpen: false,
      guestBannerDismissed: false,
      backupModalOpen: false,
      upgradeModalOpen: false,
      userPlan: "free",
      isAuthenticated: false,
      auth: {
        role: "member",
        user: TEAM_MEMBERS[1],
        email: "",
      },
      supabaseStatus: isSupabaseConfigured ? "connecting" : "local",
      toasts: [],

      teamMembers: TEAM_MEMBERS,
      projects: INITIAL_PROJECTS,
      platformTasks: INITIAL_PLATFORM_TASKS,
      activeTaskId: null,
      activeGroupChatTaskId: "",
      whatsappRules: INITIAL_WHATSAPP_RULES,
      whatsappLogs: INITIAL_WHATSAPP_LOGS,
      workflows: INITIAL_WORKFLOWS,
      notifications: INITIAL_NOTIFICATIONS,

      xp: 235,
      habits: INITIAL_HABITS,
      habitLogs: INITIAL_HABIT_LOGS,
      reminders: INITIAL_REMINDERS,
      goals: INITIAL_GOALS,
      focusSessions: INITIAL_FOCUS_SESSIONS,

      pages: INITIAL_PAGES,
      recentlyVisited: INITIAL_RECENTLY_VISITED,
      notetakerSteps: INITIAL_NOTETAKER_STEPS,
      homeTasks: INITIAL_HOME_TASKS,
      calendarEvents: INITIAL_CALENDAR_EVENTS,
      selectedEventId: "",
      calendarViewMode: "5day",
      selectedCalendarDay: new Date().getDate(),
      calendarMonthOffset: 0,

      chatMessages: INITIAL_CHAT_MESSAGES,
      chatSourceFilter: "All sources",
      aiLoading: false,
      aiProviderLabel: null,

      libraryItems: [...INITIAL_LIBRARY_ITEMS, ...INITIAL_ARCHIVED_ITEMS],
      libraryTab: "table",
      customLibraryViews: [],

      sharedMilestones: INITIAL_SHARED_MILESTONES,
      crossFunctionalItems: INITIAL_CROSS_FUNCTIONAL,
      threadComments: INITIAL_THREAD_COMMENTS,
      shareMembers: INITIAL_SHARE_MEMBERS,
      shareToWeb: false,
      sharedFavorite: false,

      meetingActions: INITIAL_MEETING_ACTIONS,
      discussionNotes: INITIAL_DISCUSSION_NOTES,
      transcript: INITIAL_TRANSCRIPT,
      meetingsFavorite: false,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      setView: (view, pageId) => {
        set((state) => ({
          activeView: view,
          activePageId: pageId ?? state.activePageId,
          sharePopoverOpen: false,
          sharedExpanded: view === "shared" ? true : state.sharedExpanded,
        }));
      },

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSharedExpanded: () => set((s) => ({ sharedExpanded: !s.sharedExpanded })),
      setSharePopoverOpen: (open) => set({ sharePopoverOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setAIDrawerOpen: (open) => set({ aiDrawerOpen: open }),
      dismissGuestBanner: () => set({ guestBannerDismissed: true }),
      setBackupModalOpen: (open) => set({ backupModalOpen: open }),
      setUpgradeModalOpen: (open) => set({ upgradeModalOpen: open }),
      setUserPlan: (plan) => {
        set({ userPlan: plan });
        get().pushToast(
          plan === "premium"
            ? "Premium Plan active — ads removed & AI/Voice/WhatsApp unlocked"
            : "Switched to Free Plan"
        );
      },

      loginAs: (role, user, email) => {
        set({
          isAuthenticated: true,
          auth: { role, user, email },
          activeView: "home",
        });
        get().pushToast(
          role === "admin"
            ? `Signed in as Admin (${user.name})`
            : `Signed in as Team Member (${user.name})`
        );
      },

      logout: () => {
        set({
          isAuthenticated: false,
          auth: {
            role: "member",
            user: TEAM_MEMBERS[1],
            email: "",
          },
          activeView: "home",
          sharePopoverOpen: false,
          activeTaskId: null,
        });
        get().pushToast("Signed out");
      },

      hydrateFromSupabase: async () => {
        if (!isSupabaseConfigured) {
          set({ supabaseStatus: "local" });
          return;
        }
        try {
          const email = get().auth.email;
          const snap = await fetchSupabaseSnapshot(email);
          if (!snap) {
            set({ supabaseStatus: "error" });
            return;
          }
          lastRemoteHydrateAt = Date.now();
          const patch: Partial<WorkspaceState> = { supabaseStatus: "synced" };
          if (snap.teamMembers) patch.teamMembers = snap.teamMembers;
          if (snap.projects) patch.projects = snap.projects;
          if (Array.isArray(snap.platformTasks)) {
            patch.platformTasks = snap.platformTasks;
            const currentChatId = get().activeGroupChatTaskId;
            if (!snap.platformTasks.some((t) => t.id === currentChatId)) {
              patch.activeGroupChatTaskId = snap.platformTasks[0]?.id ?? "";
            }
          }
          if (snap.workspaceDocs) {
            Object.assign(patch, snap.workspaceDocs);
            if (Array.isArray(patch.meetingActions)) {
              patch.meetingActions = patch.meetingActions.filter(
                (a) => !LEGACY_MEETING_ACTION_IDS.has(a.id)
              );
            }
            if (Array.isArray(patch.transcript)) {
              patch.transcript = patch.transcript.filter(
                (t) => !LEGACY_TRANSCRIPT_IDS.has(t.id)
              );
            }
            if (Array.isArray(patch.discussionNotes)) {
              patch.discussionNotes = patch.discussionNotes.filter(
                (n) => !LEGACY_DISCUSSION_NOTES.has(n)
              );
            }
            if (Array.isArray(patch.chatMessages)) {
              patch.chatMessages = patch.chatMessages.filter(
                (m) => !LEGACY_CHAT_MSG_IDS.has(m.id)
              );
            }
            if (Array.isArray(patch.libraryItems)) {
              patch.libraryItems = patch.libraryItems.filter(
                (i) => !LEGACY_LIBRARY_ITEM_IDS.has(i.id)
              );
            }
          }
          if (snap.personalDocs) {
            Object.assign(patch, snap.personalDocs);
            if (Array.isArray(patch.homeTasks)) {
              patch.homeTasks = patch.homeTasks.filter(
                (t) => !LEGACY_HOME_TASK_IDS.has(t.id)
              );
            }
          }
          set(patch);
        } catch {
          set({ supabaseStatus: "error" });
        }
      },

      pushWorkspaceDocsToSupabase: () => {
        if (!isSupabaseConfigured) return;
        // Skip echoing back immediately after hydrating remote changes
        if (Date.now() - lastRemoteHydrateAt < 1200) return;
        const s = get();
        const sharedPayload: Record<string, unknown> = {
          pages: s.pages,
          calendarEvents: s.calendarEvents,
          chatMessages: s.chatMessages,
          libraryItems: s.libraryItems,
          customLibraryViews: s.customLibraryViews,
          sharedMilestones: s.sharedMilestones,
          crossFunctionalItems: s.crossFunctionalItems,
          threadComments: s.threadComments,
          shareMembers: s.shareMembers,
          shareToWeb: s.shareToWeb,
          meetingActions: s.meetingActions,
          discussionNotes: s.discussionNotes,
          transcript: s.transcript,
          whatsappRules: s.whatsappRules,
          whatsappLogs: s.whatsappLogs,
          workflows: s.workflows,
        };
        const personalPayload: Record<string, unknown> = {
          homeTasks: s.homeTasks,
          notetakerSteps: s.notetakerSteps,
          xp: s.xp,
          habits: s.habits,
          habitLogs: s.habitLogs,
          reminders: s.reminders,
          goals: s.goals,
          focusSessions: s.focusSessions,
          notifications: s.notifications,
        };
        syncWorkspaceDocsDebounced(sharedPayload, personalPayload, s.auth.email);
      },

      setActiveTaskId: (id) => set({ activeTaskId: id }),
      setActiveGroupChatTaskId: (id) => set({ activeGroupChatTaskId: id }),

      addTeamMember: (name, role = "Team Member") => {
        const cleanName = name.trim();
        if (!cleanName) return null;
        const existing = get().teamMembers.find(
          (m) => m.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (existing) {
          get().pushToast(`"${cleanName}" is already in the team`);
          return null;
        }
        const initials = cleanName
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "TM";
        const palette = [
          "#0891B2",
          "#DC2626",
          "#7C3AED",
          "#0D9488",
          "#EA580C",
          "#2563EB",
          "#16A34A",
          "#DB2777",
        ];
        const color = palette[get().teamMembers.length % palette.length];
        const newMember: TeamMember = {
          name: cleanName,
          initials,
          color,
          role: role.trim() || "Team Member",
        };
        set((s) => ({ teamMembers: [...s.teamMembers, newMember] }));
        syncAddTeamMember(newMember);
        get().pushToast(`Added ${cleanName} (${newMember.role}) to the team`);
        get().pushNotification({
          title: `Member added: ${cleanName}`,
          body: `${cleanName} joined as ${newMember.role}.`,
          targetView: "admin",
        });
        return newMember;
      },

      removeTeamMember: (name) => {
        const state = get();
        const target = state.teamMembers.find((m) => m.name === name);
        if (!target) return;
        if (target.role === "Admin" || state.auth.user.name === name) {
          get().pushToast("Cannot remove the active Admin account");
          return;
        }
        const remaining = state.teamMembers.filter((m) => m.name !== name);
        const fallback =
          remaining.find((m) => m.role !== "Admin") ??
          remaining[0] ??
          TEAM_MEMBERS[0];

        const affectedTasks: { task: PlatformTask; msg: TaskChatMessage }[] = [];
        set((s) => ({
          teamMembers: remaining,
          platformTasks: s.platformTasks.map((t) => {
            const current = t.assignees?.length ? t.assignees : [t.assignee];
            if (!current.some((m) => m.name === name)) return t;
            const nextAssignees = current.filter((m) => m.name !== name);
            const finalList =
              nextAssignees.length > 0 ? nextAssignees : [fallback];
            const sysMsg: TaskChatMessage = {
              id: generateId("tcm"),
              author: "Nuvio System",
              initials: "NV",
              color: "#2383E2",
              time: "Just now",
              kind: "system",
              text:
                nextAssignees.length > 0
                  ? `${name} was removed from the workspace & this task.`
                  : `${name} was removed; task reassigned to ${fallback.name}.`,
            };
            const updatedTask = {
              ...t,
              assignee: finalList[0],
              assignees: finalList,
              messages: [...t.messages, sysMsg],
            };
            affectedTasks.push({ task: updatedTask, msg: sysMsg });
            return updatedTask;
          }),
        }));
        syncRemoveTeamMember(name);
        for (const item of affectedTasks) {
          syncUpsertTask(item.task);
          syncUpsertMessage(item.task.id, item.msg);
        }
        get().pushToast(`Removed ${name} from the team`);
        get().pushNotification({
          title: `Member removed: ${name}`,
          body: `Removed from workspace and reassigned any solo tasks.`,
          targetView: "admin",
        });
      },

      addProject: (name, color = "#2383E2") => {
        const clean = name.trim();
        if (!clean) return;
        const proj: ProjectItem = {
          id: generateId("proj"),
          name: clean,
          color,
          description: "Workspace project",
        };
        set((s) => ({ projects: [...s.projects, proj] }));
        syncUpsertProject(proj);
        get().pushToast(`Project "${clean}" created`);
      },

      addPlatformTask: (input) => {
        const id = generateId("pt");
        const clean = input.title.trim() || "Untitled Task";
        const roster = get().teamMembers;
        const requested =
          input.assignees && input.assignees.length > 0
            ? input.assignees
            : input.assignee
            ? [input.assignee]
            : [];
        const list = stripAdminFromAssignees(requested, roster);
        const assignee = list[0] ?? roster.find((m) => m.role !== "Admin") ?? TEAM_MEMBERS[1] ?? TEAM_MEMBERS[0];
        const nowStr = new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const newTask: PlatformTask = {
          id,
          title: clean,
          description: input.description?.trim() || "Task details & collaboration thread.",
          projectId: input.projectId,
          status: input.status ?? "To Do",
          priority: input.priority ?? "Medium",
          assignee,
          assignees: list,
          dueDate: input.dueDate || "2027-01-08",
          recurring: input.recurring ?? "None",
          subtasks: (input.subtasks ?? []).map((st) => ({
            id: generateId("st"),
            title: st,
            completed: false,
          })),
          attachments: [],
          messages: [
            {
              id: generateId("tcm"),
              author: "Nuvio System",
              initials: "NV",
              color: "#2383E2",
              time: nowStr,
              kind: "system",
              text: `Group chat created for ${list.length} assigned member(s): ${list.map((m) => `${m.name} (${m.role})`).join(", ")}. Admin has oversight access.`,
            },
          ],
        };
        set((s) => ({
          platformTasks: [newTask, ...s.platformTasks],
          activeGroupChatTaskId: id,
        }));
        syncUpsertTaskWithMessages(newTask, newTask.messages);
        get().pushNotification({
          title: `Task assigned: ${clean}`,
          body: `${list.length} member(s) assigned • Group chat ready`,
          targetView: "group-chats",
          targetTaskId: id,
        });
        if (get().userPlan === "premium" && get().whatsappRules.onAssigned) {
          get().sendWhatsAppAlert(
            list.map((m) => m.name).join(", "),
            `New task assigned: "${clean}" (${newTask.priority}, due ${newTask.dueDate}).`,
            "Task Assigned"
          );
        }
        return id;
      },

      toggleTaskAssignee: (taskId, member) => {
        let updatedTask: PlatformTask | null = null;
        let createdSys: TaskChatMessage | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== taskId) return t;
            if (member.role === "Admin") {
              get().pushToast("Admin oversees chats without being assigned to tasks");
              return t;
            }
            const current = (t.assignees?.length ? t.assignees : [t.assignee]).filter(
              (m) => m.role !== "Admin"
            );
            const exists = current.some((m) => sameMemberName(m.name, member.name));
            let next: TeamMember[];
            if (exists) {
              if (current.length <= 1) {
                get().pushToast("At least 1 member must remain assigned");
                return t;
              }
              next = current.filter((m) => !sameMemberName(m.name, member.name));
            } else {
              next = [...current, member];
            }
            createdSys = {
              id: generateId("tcm"),
              author: "Nuvio System",
              initials: "NV",
              color: "#2383E2",
              time: "Just now",
              kind: "system",
              text: exists
                ? `${member.name} (${member.role}) was removed from this task group chat.`
                : `${member.name} (${member.role}) was added to this task group chat (${next.length} assigned member(s)).`,
            };
            updatedTask = {
              ...t,
              assignee: next[0],
              assignees: next,
              messages: [...t.messages, createdSys],
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) syncUpsertTask(updatedTask);
        if (createdSys) syncUpsertMessage(taskId, createdSys);
      },

      deleteTaskChatMessage: (taskId, messageId) => {
        set((s) => ({
          platformTasks: s.platformTasks.map((t) =>
            t.id !== taskId
              ? t
              : { ...t, messages: t.messages.filter((m) => m.id !== messageId) }
          ),
        }));
        syncDeleteMessage(messageId);
        get().pushToast("Message removed by Admin");
      },

      updatePlatformTask: (id, patch) => {
        const prev = get().platformTasks.find((t) => t.id === id);
        const actor = get().auth.user;
        const statusChanged =
          Boolean(prev) &&
          Boolean(patch.status) &&
          patch.status !== prev?.status;
        const statusMsg: TaskChatMessage | null =
          prev && statusChanged && patch.status
            ? {
                id: generateId("tcm"),
                author: "Nuvio System",
                initials: "NV",
                color:
                  patch.status === "Stuck"
                    ? "#E06C65"
                    : patch.status === "Doubt"
                    ? "#A78BFA"
                    : patch.status === "Done"
                    ? "#4DAB78"
                    : "#2383E2",
                time: new Date().toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                kind: "system",
                text: `${actor.name} (${actor.role}) updated status: ${prev.status} → ${patch.status}.`,
              }
            : null;

        let updatedTask: PlatformTask | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== id) return t;
            updatedTask = {
              ...t,
              ...patch,
              messages: statusMsg ? [...t.messages, statusMsg] : t.messages,
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) {
          if (statusMsg) {
            syncUpsertTaskWithMessages(updatedTask, [statusMsg]);
          } else {
            syncUpsertTask(updatedTask);
          }
        }
        if (prev && statusChanged && patch.status) {
          if (patch.status === "Doubt" || patch.status === "Stuck") {
            get().pushNotification({
              title: `${patch.status}: ${prev.title}`,
              body: `${actor.name} marked this task as ${patch.status}. Open group chat to help.`,
              targetView: "group-chats",
              targetTaskId: id,
            });
          } else if (patch.status === "Done") {
            get().pushNotification({
              title: `Completed: ${prev.title}`,
              body: `${actor.name} marked this task as Done.`,
              targetView: "admin",
              targetTaskId: id,
            });
          }
        }
        if (
          prev &&
          patch.status === "Done" &&
          prev.status !== "Done" &&
          get().userPlan === "premium" &&
          get().whatsappRules.onStatusDone
        ) {
          get().sendWhatsAppAlert(
            prev.assignee.name,
            `Completed: "${prev.title}" has been marked Done.`,
            "Status Updated"
          );
        }
      },

      deletePlatformTask: (id) => {
        set((s) => ({
          platformTasks: s.platformTasks.filter((t) => t.id !== id),
          activeTaskId: s.activeTaskId === id ? null : s.activeTaskId,
        }));
        syncDeleteTask(id);
      },

      toggleSubtask: (taskId, subtaskId) => {
        let updatedTask: PlatformTask | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== taskId) return t;
            const nextSubs = t.subtasks.map((st) =>
              st.id === subtaskId ? { ...st, completed: !st.completed } : st
            );
            updatedTask = { ...t, subtasks: nextSubs };
            return updatedTask;
          }),
        }));
        if (updatedTask) syncUpsertTask(updatedTask);
      },

      addSubtask: (taskId, title) => {
        const clean = title.trim();
        if (!clean) return;
        let updatedTask: PlatformTask | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== taskId) return t;
            updatedTask = {
              ...t,
              subtasks: [
                ...t.subtasks,
                { id: generateId("st"), title: clean, completed: false },
              ],
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) syncUpsertTask(updatedTask);
      },

      addTaskAttachment: (taskId, att) => {
        let updatedTask: PlatformTask | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== taskId) return t;
            updatedTask = {
              ...t,
              attachments: [
                ...t.attachments,
                { ...att, id: generateId("att"), uploadedAt: "Just now" },
              ],
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) syncUpsertTask(updatedTask);
        get().pushToast(`Attached "${att.name}"`);
      },

      removeTaskAttachment: (taskId, attId) => {
        let updatedTask: PlatformTask | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) => {
            if (t.id !== taskId) return t;
            updatedTask = {
              ...t,
              attachments: t.attachments.filter((a) => a.id !== attId),
            };
            return updatedTask;
          }),
        }));
        if (updatedTask) syncUpsertTask(updatedTask);
      },

      addTaskChatMessage: (taskId, msg) => {
        const nowStr = new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const fullMsg: TaskChatMessage = {
          ...msg,
          id: generateId("tcm"),
          time: nowStr,
        };
        set((s) => ({
          platformTasks: s.platformTasks.map((t) =>
            t.id !== taskId
              ? t
              : { ...t, messages: [...t.messages, fullMsg] }
          ),
        }));
        syncUpsertMessage(taskId, fullMsg);
      },

      toggleFlagMessage: (taskId, messageId) => {
        let updatedMsg: TaskChatMessage | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) =>
            t.id !== taskId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) => {
                    if (m.id !== messageId) return m;
                    updatedMsg = { ...m, flagged: !m.flagged, reviewed: false };
                    return updatedMsg;
                  }),
                }
          ),
        }));
        if (updatedMsg) syncUpsertMessage(taskId, updatedMsg);
        get().pushToast("Updated Admin review flag");
      },

      markMessageReviewed: (taskId, messageId) => {
        let updatedMsg: TaskChatMessage | null = null;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) =>
            t.id !== taskId
              ? t
              : {
                  ...t,
                  messages: t.messages.map((m) => {
                    if (m.id !== messageId) return m;
                    updatedMsg = { ...m, flagged: false, reviewed: true };
                    return updatedMsg;
                  }),
                }
          ),
        }));
        if (updatedMsg) syncUpsertMessage(taskId, updatedMsg);
      },

      generateTaskChatSummary: (taskId) => {
        const task = get().platformTasks.find((t) => t.id === taskId);
        if (!task) return;
        const done = task.subtasks.filter((st) => st.completed).length;
        const lastMsg = task.messages[task.messages.length - 1];
        const summary =
          task.messages.length === 0
            ? `No messages yet. ${done}/${task.subtasks.length} subtasks complete; assigned to ${task.assignee.name}.`
            : `${task.messages.length} message(s) reviewed (${task.messages.filter((m) => m.kind === "voice").length} voice). Latest from ${lastMsg.author}: "${lastMsg.text.slice(0, 95)}${lastMsg.text.length > 95 ? "..." : ""}" • ${done}/${task.subtasks.length} subtasks done.`;
        set((s) => ({
          platformTasks: s.platformTasks.map((t) =>
            t.id === taskId ? { ...t, aiSummary: summary } : t
          ),
        }));
        get().pushToast("AI thread summary generated");
      },

      rebalanceWorkload: () => {
        const roster = get().teamMembers.filter((m) => m.role !== "Admin");
        const openTasks = get().platformTasks.filter((t) => t.status !== "Done");
        if (openTasks.length < 2 || roster.length < 2) return;
        let moved = 0;
        const updated = [...get().platformTasks];
        const counts = new Map<string, number>();
        for (const m of roster) counts.set(m.name, 0);
        for (const t of openTasks) {
          counts.set(t.assignee.name, (counts.get(t.assignee.name) ?? 0) + 1);
        }

        for (let iter = 0; iter < openTasks.length; iter++) {
          let busiest = roster[0];
          let lightest = roster[0];
          for (const m of roster) {
            if ((counts.get(m.name) ?? 0) > (counts.get(busiest.name) ?? 0)) busiest = m;
            if ((counts.get(m.name) ?? 0) < (counts.get(lightest.name) ?? 0)) lightest = m;
          }
          if ((counts.get(busiest.name) ?? 0) - (counts.get(lightest.name) ?? 0) <= 1) break;
          const idx = updated.findIndex(
            (t) => t.status !== "Done" && t.assignee.name === busiest.name
          );
          if (idx === -1) break;
          const existingList = updated[idx].assignees?.length
            ? updated[idx].assignees
            : [updated[idx].assignee];
          const nextList = existingList.some((m) => m.name === lightest.name)
            ? [lightest, ...existingList.filter((m) => m.name !== lightest.name)]
            : [lightest, ...existingList.filter((m) => m.name !== busiest.name)];
          updated[idx] = {
            ...updated[idx],
            assignee: lightest,
            assignees: nextList,
          };
          counts.set(busiest.name, (counts.get(busiest.name) ?? 1) - 1);
          counts.set(lightest.name, (counts.get(lightest.name) ?? 0) + 1);
          moved++;
        }

        set({ platformTasks: updated });
        for (const t of updated) syncUpsertTask(t);
        if (moved > 0) {
          get().pushToast(`Rebalanced ${moved} task(s) across the team`);
          get().pushNotification({
            title: "Smart Workload Rebalanced",
            body: `Moved ${moved} open task(s) to balance member capacity.`,
            targetView: "admin",
          });
        } else {
          get().pushToast("Workload is already balanced");
        }
      },

      updateWhatsAppRules: (patch) =>
        set((s) => ({ whatsappRules: { ...s.whatsappRules, ...patch } })),

      sendWhatsAppAlert: (recipient, message, trigger) => {
        const nowStr = new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        set((s) => ({
          whatsappLogs: [
            {
              id: generateId("wa"),
              recipient,
              message,
              trigger,
              sentAt: `Today • ${nowStr}`,
            },
            ...s.whatsappLogs,
          ],
        }));
        get().pushToast(`WhatsApp alert queued for ${recipient}`);
      },

      toggleWorkflow: (id) =>
        set((s) => ({
          workflows: s.workflows.map((w) =>
            w.id === id ? { ...w, enabled: !w.enabled } : w
          ),
        })),

      addWorkflow: (name, trigger, action) => {
        const clean = name.trim();
        if (!clean) return;
        set((s) => ({
          workflows: [
            {
              id: generateId("wf"),
              name: clean,
              trigger: trigger.trim() || "Task updated",
              action: action.trim() || "Notify assignee",
              enabled: true,
            },
            ...s.workflows,
          ],
        }));
        get().pushToast(`Workflow "${clean}" enabled`);
      },

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      pushNotification: (n) => {
        const nowStr = "Just now";
        set((s) => ({
          notifications: [
            { ...n, id: generateId("ntf"), time: nowStr, read: false },
            ...s.notifications.slice(0, 14),
          ],
        }));
      },

      toggleHabitForDate: (habitId, dateKey = toDateKey()) =>
        set((s) => {
          const current = s.habitLogs[dateKey] ?? [];
          const exists = current.includes(habitId);
          const habit = s.habits.find((h) => h.id === habitId);
          const reward = habit?.xpReward ?? 15;
          const nextList = exists
            ? current.filter((id) => id !== habitId)
            : [...current, habitId];
          const nextXp = Math.max(0, s.xp + (exists ? -reward : reward));
          if (!exists) {
            get().pushToast(`+${reward} XP earned`);
          }
          return {
            habitLogs: { ...s.habitLogs, [dateKey]: nextList },
            xp: nextXp,
          };
        }),

      addHabit: (input) => {
        const clean = input.title.trim();
        if (!clean) return;
        const newHabit: HabitItem = {
          id: generateId("hab"),
          title: clean,
          category: input.category,
          frequency: input.frequency,
          xpReward: input.xpReward ?? 15,
          goalId: input.goalId || undefined,
        };
        set((s) => ({ habits: [...s.habits, newHabit] }));
        get().pushToast(`Added habit "${clean}"`);
      },

      deleteHabit: (id) =>
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      toggleReminder: (id) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, enabled: !r.enabled } : r
          ),
        })),

      addReminder: (title, time) => {
        const clean = title.trim();
        if (!clean) return;
        set((s) => ({
          reminders: [
            ...s.reminders,
            {
              id: generateId("rem"),
              title: clean,
              time: time.trim() || "09:00 AM",
              enabled: true,
            },
          ],
        }));
      },

      deleteReminder: (id) =>
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

      addGoal: (input) => {
        const clean = input.title.trim();
        if (!clean) return;
        set((s) => ({
          goals: [
            ...s.goals,
            {
              id: generateId("goal"),
              title: clean,
              description: input.description.trim() || "Linked daily habits build toward this objective.",
              targetDate: input.targetDate.trim() || "Ongoing",
              accent: input.accent,
            },
          ],
        }));
        get().pushToast(`Created goal "${clean}"`);
      },

      deleteGoal: (id) =>
        set((s) => ({
          goals: s.goals.filter((g) => g.id !== id),
          habits: s.habits.map((h) =>
            h.goalId === id ? { ...h, goalId: undefined } : h
          ),
        })),

      logFocusSession: (label, minutes) => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const xpGain = Math.max(10, Math.round(minutes));
        set((s) => ({
          xp: s.xp + xpGain,
          focusSessions: [
            {
              id: generateId("fs"),
              label: label.trim() || "Deep focus session",
              minutes,
              completedAt: `Today • ${timeStr}`,
            },
            ...s.focusSessions,
          ],
        }));
        get().pushToast(`Focus complete — +${xpGain} XP`);
      },

      pushToast: (message) => {
        const id = generateId("toast");
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message }] }));
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 2800);
        }
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      toggleNotetakerStep: (id) =>
        set((s) => ({
          notetakerSteps: s.notetakerSteps.map((step) =>
            step.id === id ? { ...step, completed: !step.completed } : step
          ),
        })),

      toggleHomeTask: (id) =>
        set((s) => ({
          homeTasks: s.homeTasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        })),

      addHomeTask: (title, priority = "Medium") => {
        const clean = title.trim();
        if (!clean) return;
        set((s) => ({
          homeTasks: [
            ...s.homeTasks,
            {
              id: generateId("task"),
              title: clean,
              completed: false,
              priority,
              dueLabel: "Today",
              dueBucket: "today",
            },
          ],
        }));
      },

      deleteHomeTask: (id) =>
        set((s) => ({ homeTasks: s.homeTasks.filter((t) => t.id !== id) })),

      createPage: (title = "Untitled", icon = "📄", blocks) => {
        const id = generateId("page");
        const initialBlocks: EditorBlock[] =
          blocks && blocks.length > 0
            ? blocks
            : [
                {
                  id: generateId("blk"),
                  type: "text",
                  content: "",
                },
              ];
        const newPage: WorkspacePage = {
          id,
          title,
          icon,
          section: "private",
          updatedAt: "Edited just now",
          favorite: false,
          blocks: initialBlocks,
        };
        set((s) => ({
          pages: [...s.pages, newPage],
          activePageId: id,
          activeView: "editor",
        }));
        return id;
      },

      createPageFromTemplate: (tpl) => {
        const clonedBlocks = tpl.blocks.map((b) => ({
          ...b,
          id: generateId("blk"),
        }));
        get().createPage(tpl.title, tpl.icon, clonedBlocks);
        get().pushToast(`Created "${tpl.title}" from template`);
      },

      updatePageTitle: (pageId, title) =>
        set((s) => ({
          pages: s.pages.map((p) =>
            p.id === pageId ? { ...p, title, updatedAt: "Edited just now" } : p
          ),
        })),

      togglePageFavorite: (pageId) =>
        set((s) => ({
          pages: s.pages.map((p) =>
            p.id === pageId ? { ...p, favorite: !p.favorite } : p
          ),
        })),

      updateBlock: (pageId, blockId, patch) =>
        set((s) => ({
          pages: s.pages.map((p) =>
            p.id !== pageId
              ? p
              : {
                  ...p,
                  updatedAt: "Edited just now",
                  blocks: p.blocks.map((b) =>
                    b.id === blockId ? { ...b, ...patch } : b
                  ),
                }
          ),
        })),

      insertBlockAfter: (pageId, afterBlockId, type, content = "") => {
        const newId = generateId("blk");
        const newBlock: EditorBlock = {
          id: newId,
          type,
          content,
          checked: type === "todo" ? false : undefined,
          calloutIcon: type === "callout" ? "lightbulb" : undefined,
          language: type === "code" ? "typescript" : undefined,
          tableRows:
            type === "table"
              ? [
                  ["Milestone", "Owner", "Status"],
                  ["Kickoff Spec", "Prajwal D.", "In Progress"],
                  ["QA Review", "Sarah T.", "Planned"],
                ]
              : undefined,
        };
        set((s) => ({
          pages: s.pages.map((p) => {
            if (p.id !== pageId) return p;
            if (!afterBlockId) {
              return { ...p, updatedAt: "Edited just now", blocks: [...p.blocks, newBlock] };
            }
            const idx = p.blocks.findIndex((b) => b.id === afterBlockId);
            const nextBlocks = [...p.blocks];
            nextBlocks.splice(idx + 1, 0, newBlock);
            return { ...p, updatedAt: "Edited just now", blocks: nextBlocks };
          }),
        }));
        return newId;
      },

      deleteBlock: (pageId, blockId) =>
        set((s) => ({
          pages: s.pages.map((p) => {
            if (p.id !== pageId) return p;
            if (p.blocks.length <= 1) return p;
            return {
              ...p,
              updatedAt: "Edited just now",
              blocks: p.blocks.filter((b) => b.id !== blockId),
            };
          }),
        })),

      setChatSourceFilter: (filter) => set({ chatSourceFilter: filter }),

      sendChatMessage: (prompt) => {
        const clean = prompt.trim();
        if (!clean) return;
        const state = get();
        const userMsg: ChatMessage = {
          id: generateId("msg"),
          role: "user",
          content: clean,
          createdAt: "Just now",
        };
        const aiCtx: WorkspaceAIContext = {
          tasks: state.homeTasks,
          platformTasks: state.platformTasks,
          teamMembers: state.teamMembers,
          projects: state.projects,
          calendarEvents: state.calendarEvents,
          libraryItems: state.libraryItems,
          meetingActions: state.meetingActions,
          discussionNotes: state.discussionNotes,
          transcript: state.transcript,
          habits: state.habits,
          habitLogs: state.habitLogs,
          focusSessions: state.focusSessions,
          pages: state.pages,
          userName: state.auth.user.name,
          userRole: state.auth.role,
          sourceFilter: state.chatSourceFilter,
        };
        const localReply = buildWorkspaceAIReply(clean, aiCtx);
        set((s) => ({
          chatMessages: [...s.chatMessages, userMsg, localReply],
          aiLoading: true,
        }));

        // Optional server LLM enhancement (uses Gemini/OpenAI if configured in env)
        const contextSummary = buildWorkspaceContextSummary(aiCtx);
        void fetch("/api/nuvio-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: clean,
            sourceFilter: state.chatSourceFilter,
            contextSummary,
            userName: state.auth.user.name,
            userRole: state.auth.role,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then(
            (
              data: {
                mode?: "llm" | "local";
                provider?: string;
                text?: string;
              } | null
            ) => {
              if (data?.mode === "llm" && data.text) {
                const providerLabel =
                  data.provider === "gemini"
                    ? "Gemini Live"
                    : data.provider === "openai"
                    ? "OpenAI Live"
                    : "LLM Live";
                set((s) => ({
                  aiLoading: false,
                  aiProviderLabel: providerLabel,
                  chatMessages: s.chatMessages.map((m) =>
                    m.id === localReply.id
                      ? { ...m, content: data.text!, sections: undefined }
                      : m
                  ),
                }));
              } else {
                set({ aiLoading: false });
              }
            }
          )
          .catch(() => set({ aiLoading: false }));
      },

      clearChatMessages: () => {
        set({ chatMessages: [], aiLoading: false });
        get().pushToast("Started a fresh Nuvio AI chat");
      },

      toggleChatReaction: (msgId, reaction) =>
        set((s) => ({
          chatMessages: s.chatMessages.map((m) =>
            m.id === msgId
              ? { ...m, reaction: m.reaction === reaction ? null : reaction }
              : m
          ),
        })),

      regenerateLastReply: () => {
        const state = get();
        const lastUser = [...state.chatMessages].reverse().find((m) => m.role === "user");
        if (!lastUser) return;
        const aiCtx: WorkspaceAIContext = {
          tasks: state.homeTasks,
          platformTasks: state.platformTasks,
          teamMembers: state.teamMembers,
          projects: state.projects,
          calendarEvents: state.calendarEvents,
          libraryItems: state.libraryItems,
          meetingActions: state.meetingActions,
          discussionNotes: state.discussionNotes,
          transcript: state.transcript,
          habits: state.habits,
          habitLogs: state.habitLogs,
          focusSessions: state.focusSessions,
          pages: state.pages,
          userName: state.auth.user.name,
          userRole: state.auth.role,
          sourceFilter: state.chatSourceFilter,
        };
        const refreshed = buildWorkspaceAIReply(lastUser.content, aiCtx);
        set((s) => {
          const next = [...s.chatMessages];
          const lastIdx = next.length - 1;
          if (lastIdx >= 0 && next[lastIdx].role === "assistant") {
            next[lastIdx] = { ...refreshed, createdAt: "Regenerated just now" };
          } else {
            next.push(refreshed);
          }
          return { chatMessages: next };
        });
        get().pushToast("Response regenerated from live workspace data");
      },

      setLibraryTab: (tab) => set({ libraryTab: tab }),
      addCustomLibraryView: (name) => {
        const clean = name.trim();
        if (!clean) return;
        set((s) => {
          if (s.customLibraryViews.some((v) => v.toLowerCase() === clean.toLowerCase())) {
            return s;
          }
          return { customLibraryViews: [...s.customLibraryViews, clean] };
        });
      },

      deleteCustomLibraryView: (name) => {
        set((s) => ({
          customLibraryViews: s.customLibraryViews.filter((v) => v !== name),
        }));
      },

      addLibraryItem: (nameOrInput, status = "In Progress", priority = "Medium") => {
        const state = get();
        const isObj = typeof nameOrInput === "object";
        const clean = (isObj ? nameOrInput.name : nameOrInput).trim();
        if (!clean) return;

        const chosenOwnerName = isObj ? nameOrInput.ownerName : undefined;
        const owner =
          state.teamMembers.find(
            (m) => m.name.toLowerCase() === (chosenOwnerName ?? "").toLowerCase()
          ) ?? state.auth.user;
        const dates = formatLibraryDates(isObj ? nameOrInput.isoDueDate : undefined);
        const tags =
          isObj && nameOrInput.tags && nameOrInput.tags.length > 0
            ? nameOrInput.tags.map((t) => t.trim()).filter(Boolean)
            : ["Workspace"];

        const item: LibraryItem = {
          id: generateId("lib"),
          name: clean,
          icon: (isObj && nameOrInput.icon) || "📄",
          status: (isObj && nameOrInput.status) || status,
          priority: (isObj && nameOrInput.priority) || priority,
          ownerInitials: owner.initials,
          ownerName: owner.name,
          ownerColor: owner.color,
          dueDate: dates.dueDate,
          shortDue: dates.shortDue,
          isoDueDate: dates.isoDueDate,
          tags,
          notes: isObj ? nameOrInput.notes?.trim() || undefined : undefined,
          link: isObj ? nameOrInput.link?.trim() || undefined : undefined,
        };
        set((s) => ({ libraryItems: [item, ...s.libraryItems] }));
      },

      updateLibraryItem: (id, patch) => {
        const state = get();
        set((s) => ({
          libraryItems: s.libraryItems.map((item) => {
            if (item.id !== id) return item;
            const next: LibraryItem = { ...item };
            if (patch.name !== undefined) next.name = patch.name.trim() || item.name;
            if (patch.icon !== undefined) next.icon = patch.icon || "📄";
            if (patch.status !== undefined) next.status = patch.status;
            if (patch.priority !== undefined) next.priority = patch.priority;
            if (patch.tags !== undefined) {
              next.tags = patch.tags.map((t) => t.trim()).filter(Boolean);
            }
            if (patch.notes !== undefined) next.notes = patch.notes;
            if (patch.link !== undefined) next.link = patch.link;
            if (patch.isoDueDate !== undefined) {
              const dates = formatLibraryDates(patch.isoDueDate);
              next.isoDueDate = dates.isoDueDate;
              next.dueDate = dates.dueDate;
              next.shortDue = dates.shortDue;
            }
            if (patch.ownerName !== undefined) {
              const owner = state.teamMembers.find(
                (m) => m.name.toLowerCase() === patch.ownerName!.toLowerCase()
              );
              if (owner) {
                next.ownerName = owner.name;
                next.ownerInitials = owner.initials;
                next.ownerColor = owner.color;
              }
            }
            return next;
          }),
        }));
      },

      deleteLibraryItem: (id) =>
        set((s) => ({
          libraryItems: s.libraryItems.filter((item) => item.id !== id),
        })),

      clearLibraryArchive: () =>
        set((s) => ({
          libraryItems: s.libraryItems.filter((item) => !item.archived),
        })),

      cycleLibraryStatus: (id) =>
        set((s) => ({
          libraryItems: s.libraryItems.map((item) => {
            if (item.id !== id) return item;
            const nextIdx = (STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length;
            return { ...item, status: STATUS_CYCLE[nextIdx] };
          }),
        })),

      setLibraryStatus: (id, status) =>
        set((s) => ({
          libraryItems: s.libraryItems.map((item) =>
            item.id === id ? { ...item, status } : item
          ),
        })),

      cycleLibraryPriority: (id) =>
        set((s) => ({
          libraryItems: s.libraryItems.map((item) => {
            if (item.id !== id) return item;
            const nextIdx = (PRIORITY_CYCLE.indexOf(item.priority) + 1) % PRIORITY_CYCLE.length;
            return { ...item, priority: PRIORITY_CYCLE[nextIdx] };
          }),
        })),

      archiveLibraryItem: (id) =>
        set((s) => ({
          libraryItems: s.libraryItems.map((item) =>
            item.id === id ? { ...item, archived: true } : item
          ),
        })),

      restoreLibraryItem: (id) =>
        set((s) => ({
          libraryItems: s.libraryItems.map((item) =>
            item.id === id ? { ...item, archived: false } : item
          ),
        })),

      setSelectedEventId: (id) => set({ selectedEventId: id }),
      setCalendarViewMode: (mode) => set({ calendarViewMode: mode }),
      setSelectedCalendarDay: (day) => set({ selectedCalendarDay: day }),
      stepCalendarMonth: (delta) =>
        set((s) => ({ calendarMonthOffset: s.calendarMonthOffset + delta })),

      addCalendarEvent: (input) => {
        const id = generateId("evt");
        const start = formatHour(input.startHour);
        const end = formatHour(input.startHour + input.durationHours);
        const now = new Date();
        const fallbackIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const isoDate =
          input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
            ? input.date
            : fallbackIso;
        const [y, m, d] = isoDate.split("-").map(Number);
        const eventDate = new Date(y, m - 1, d);
        const dayIdx = (eventDate.getDay() + 6) % 7; // Mon=0..Sun=6
        const formattedDateLabel = eventDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });
        const actor = get().auth.user;
        const newEvent: CalendarEvent = {
          id,
          title: input.title.trim() || "Untitled Event",
          date: isoDate,
          dayIndex: dayIdx,
          dateLabel: formattedDateLabel,
          startHour: input.startHour,
          durationHours: input.durationHours,
          timeRange: `${start} – ${end}`,
          location: input.location.trim() || "Online / Zoom",
          color: input.color,
          tag: input.tag.trim() || "Meeting",
          attendees: [
            {
              name: actor.name,
              role: actor.role,
              initials: actor.initials,
              color: actor.color,
            },
          ],
          extraAttendees: 0,
          agenda:
            input.agenda && input.agenda.length > 0
              ? input.agenda
              : ["Agenda items added by organizer"],
          linkedDocs: [],
          meetingUrl: (input.meetingUrl ?? "").trim(),
        };
        set((s) => ({
          calendarEvents: [...s.calendarEvents, newEvent],
          selectedEventId: id,
        }));
        return id;
      },

      deleteCalendarEvent: (id) =>
        set((s) => ({
          calendarEvents: s.calendarEvents.filter((e) => e.id !== id),
          selectedEventId: s.selectedEventId === id ? "" : s.selectedEventId,
        })),

      toggleSharedMilestone: (id) =>
        set((s) => ({
          sharedMilestones: s.sharedMilestones.map((m) =>
            m.id === id ? { ...m, completed: !m.completed } : m
          ),
        })),

      toggleSharedFavorite: () =>
        set((s) => ({ sharedFavorite: !s.sharedFavorite })),

      toggleCommentReaction: (commentId, emoji) =>
        set((s) => ({
          threadComments: s.threadComments.map((c) => {
            if (c.id !== commentId) return c;
            const existing = c.reactions.find((r) => r.emoji === emoji);
            if (!existing) {
              return {
                ...c,
                reactions: [...c.reactions, { emoji, count: 1, reacted: true }],
              };
            }
            return {
              ...c,
              reactions: c.reactions.map((r) =>
                r.emoji === emoji
                  ? { ...r, reacted: !r.reacted, count: r.reacted ? Math.max(0, r.count - 1) : r.count + 1 }
                  : r
              ),
            };
          }),
        })),

      addThreadReply: (text) => {
        const clean = text.trim();
        if (!clean) return;
        set((s) => ({
          threadComments: [
            ...s.threadComments,
            {
              id: generateId("cmt"),
              author: "Prajwal Dhande",
              initials: "PD",
              avatarColor: "#2383E2",
              timeAgo: "Just now",
              text: clean,
              reactions: [],
            },
          ],
        }));
      },

      inviteShareMember: (emailOrName) => {
        const clean = emailOrName.trim();
        if (!clean) return;
        const displayName = clean.includes("@")
          ? clean
              .split("@")[0]
              .replace(/[._-]/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase())
          : clean;
        const initials = displayName
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        const palette = ["#0891B2", "#9333EA", "#059669", "#D97706", "#DC2626"];
        const color = palette[Math.floor(Math.random() * palette.length)];
        set((s) => ({
          shareMembers: [
            ...s.shareMembers,
            {
              id: generateId("mem"),
              name: displayName,
              email: clean.includes("@") ? clean : `${clean.toLowerCase().replace(/\s+/g, ".")}@acme.dev`,
              initials: initials || "GU",
              color,
              role: "Can edit",
            },
          ],
        }));
        get().pushToast(`Invited ${displayName} to Q4 Product Launch`);
      },

      updateShareMemberRole: (id, role) =>
        set((s) => ({
          shareMembers: s.shareMembers.map((m) =>
            m.id === id ? { ...m, role } : m
          ),
        })),

      toggleShareToWeb: () =>
        set((s) => {
          const next = !s.shareToWeb;
          get().pushToast(next ? "Public web link enabled" : "Page set back to workspace-only");
          return { shareToWeb: next };
        }),

      cycleCrossFunctionalStatus: (id) =>
        set((s) => ({
          crossFunctionalItems: s.crossFunctionalItems.map((item) => {
            if (item.id !== id) return item;
            const nextIdx = (CF_STATUS_CYCLE.indexOf(item.status) + 1) % CF_STATUS_CYCLE.length;
            return { ...item, status: CF_STATUS_CYCLE[nextIdx] };
          }),
        })),

      toggleMeetingAction: (id) =>
        set((s) => ({
          meetingActions: s.meetingActions.map((a) =>
            a.id === id ? { ...a, completed: !a.completed } : a
          ),
        })),

      addMeetingAction: (text, owner, team = "Product") => {
        const clean = text.trim();
        if (!clean) return;
        const resolvedOwner = owner || get().auth.user.name;
        set((s) => ({
          meetingActions: [
            ...s.meetingActions,
            {
              id: generateId("ma"),
              text: clean,
              completed: false,
              owner: resolvedOwner,
              team,
            },
          ],
        }));
      },

      deleteMeetingAction: (id) =>
        set((s) => ({
          meetingActions: s.meetingActions.filter((a) => a.id !== id),
        })),

      addDiscussionNote: (text) => {
        const clean = text.trim();
        if (!clean) return;
        set((s) => ({ discussionNotes: [...s.discussionNotes, clean] }));
      },

      deleteDiscussionNote: (index) =>
        set((s) => ({
          discussionNotes: s.discussionNotes.filter((_, i) => i !== index),
        })),

      addTranscriptEntry: (entry) =>
        set((s) => ({
          transcript: [...s.transcript, { ...entry, id: generateId("tr") }],
        })),

      clearTranscript: () => set({ transcript: [] }),

      toggleMeetingsFavorite: () =>
        set((s) => ({ meetingsFavorite: !s.meetingsFavorite })),
    }),
    {
      name: "nuvio-workspace-v1",
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return window.localStorage;
      }),
      merge: (persistedState, currentState) => {
        const p = (persistedState as Partial<WorkspaceState>) ?? {};
        const merged = { ...currentState, ...p };

        // Strip legacy dummy members while keeping real/user-added members
        const rawMembers = Array.isArray(merged.teamMembers)
          ? merged.teamMembers.filter(
              (m) => !LEGACY_DUMMY_MEMBER_NAMES.has(m.name)
            )
          : [];
        const ensuredMembers: TeamMember[] = [...rawMembers];
        for (const seedM of TEAM_MEMBERS) {
          if (!ensuredMembers.some((m) => sameMemberName(m.name, seedM.name))) {
            ensuredMembers.push(seedM);
          }
        }
        merged.teamMembers = ensuredMembers.length > 0 ? ensuredMembers : TEAM_MEMBERS;

        // Strip legacy dummy tasks/chats (pt-1..pt-7) while keeping real user tasks
        // and guaranteeing Admin is present in every task's group chat.
        if (Array.isArray(merged.platformTasks)) {
          merged.platformTasks = merged.platformTasks
            .filter((t) => !LEGACY_DUMMY_TASK_IDS.has(t.id))
            .map((t) => {
              const cleanedAssignees = (
                Array.isArray(t.assignees) && t.assignees.length > 0
                  ? t.assignees
                  : t.assignee
                  ? [t.assignee]
                  : []
              ).filter((m) => !LEGACY_DUMMY_MEMBER_NAMES.has(m.name));
              const nonAdminOnly = stripAdminFromAssignees(
                cleanedAssignees,
                merged.teamMembers
              );
              return {
                ...t,
                assignee: nonAdminOnly[0] ?? t.assignee,
                assignees: nonAdminOnly,
              };
            });
        } else {
          merged.platformTasks = [];
        }

        // Strip legacy dummy March 2026 calendar events from old browser caches
        if (Array.isArray(merged.calendarEvents)) {
          merged.calendarEvents = merged.calendarEvents.filter(
            (ev) => !ev.id.startsWith("evt-cal-") && !ev.id.startsWith("evt-home-")
          );
        } else {
          merged.calendarEvents = [];
        }
        // Strip legacy dummy meeting action items, notes, and transcript entries
        if (Array.isArray(merged.meetingActions)) {
          merged.meetingActions = merged.meetingActions.filter(
            (a) => !LEGACY_MEETING_ACTION_IDS.has(a.id)
          );
        }
        if (Array.isArray(merged.transcript)) {
          merged.transcript = merged.transcript.filter(
            (t) => !LEGACY_TRANSCRIPT_IDS.has(t.id)
          );
        }
        if (Array.isArray(merged.discussionNotes)) {
          merged.discussionNotes = merged.discussionNotes.filter(
            (n) => !LEGACY_DISCUSSION_NOTES.has(n)
          );
        }
        // Strip legacy dummy personal My tasks (task-1..task-5)
        if (Array.isArray(merged.homeTasks)) {
          merged.homeTasks = merged.homeTasks.filter(
            (t) => !LEGACY_HOME_TASK_IDS.has(t.id)
          );
        }
        // Strip legacy dummy AI chat messages & Library records
        if (Array.isArray(merged.chatMessages)) {
          merged.chatMessages = merged.chatMessages.filter(
            (m) => !LEGACY_CHAT_MSG_IDS.has(m.id)
          );
        }
        if (Array.isArray(merged.libraryItems)) {
          merged.libraryItems = merged.libraryItems.filter(
            (i) => !LEGACY_LIBRARY_ITEM_IDS.has(i.id)
          );
        }

        if (
          merged.selectedEventId &&
          !merged.calendarEvents.some((ev) => ev.id === merged.selectedEventId)
        ) {
          merged.selectedEventId = merged.calendarEvents[0]?.id ?? "";
        }

        if (
          !merged.platformTasks.some(
            (t) => t.id === merged.activeGroupChatTaskId
          )
        ) {
          merged.activeGroupChatTaskId = merged.platformTasks[0]?.id ?? "";
        }
        return merged;
      },
      partialize: (state) => ({
        theme: state.theme,
        activeView: state.activeView,
        activePageId: state.activePageId,
        sidebarOpen: state.sidebarOpen,
        sharedExpanded: state.sharedExpanded,
        guestBannerDismissed: state.guestBannerDismissed,
        userPlan: state.userPlan,
        isAuthenticated: state.isAuthenticated,
        auth: state.auth,
        teamMembers: state.teamMembers,
        projects: state.projects,
        platformTasks: state.platformTasks,
        activeGroupChatTaskId: state.activeGroupChatTaskId,
        whatsappRules: state.whatsappRules,
        whatsappLogs: state.whatsappLogs,
        workflows: state.workflows,
        notifications: state.notifications,
        xp: state.xp,
        habits: state.habits,
        habitLogs: state.habitLogs,
        reminders: state.reminders,
        goals: state.goals,
        focusSessions: state.focusSessions,
        pages: state.pages,
        recentlyVisited: state.recentlyVisited,
        notetakerSteps: state.notetakerSteps,
        homeTasks: state.homeTasks,
        calendarEvents: state.calendarEvents,
        selectedEventId: state.selectedEventId,
        calendarViewMode: state.calendarViewMode,
        selectedCalendarDay: state.selectedCalendarDay,
        chatMessages: state.chatMessages,
        chatSourceFilter: state.chatSourceFilter,
        libraryItems: state.libraryItems,
        libraryTab: state.libraryTab,
        customLibraryViews: state.customLibraryViews,
        sharedMilestones: state.sharedMilestones,
        crossFunctionalItems: state.crossFunctionalItems,
        threadComments: state.threadComments,
        shareMembers: state.shareMembers,
        shareToWeb: state.shareToWeb,
        sharedFavorite: state.sharedFavorite,
        meetingActions: state.meetingActions,
        discussionNotes: state.discussionNotes,
        transcript: state.transcript,
        meetingsFavorite: state.meetingsFavorite,
      }),
    }
  )
);
