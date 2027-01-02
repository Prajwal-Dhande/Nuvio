"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BellRing,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  HelpCircle,
  ListTodo,
  Plus,
  Search,
  Timer,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { PriorityLevel, TaskStatus } from "@/store/types";

const TASK_STATUS_OPTIONS: TaskStatus[] = [
  "To Do",
  "In Progress",
  "Doubt",
  "Stuck",
  "In Review",
  "Done",
];

const TASK_STATUS_STYLE: Record<TaskStatus, string> = {
  "To Do": "bg-[#2B2B2B] text-[#9B9A97]",
  "In Progress": "bg-[#1D2D3E] text-[#529CCA]",
  Doubt: "bg-[#2D243B] text-[#A78BFA]",
  Stuck: "bg-[#3D2222] text-[#E06C65]",
  "In Review": "bg-[#3B2E1E] text-[#D99B43]",
  Done: "bg-[#1C3829] text-[#4DAB78]",
};
import { cn, formatHeaderDate, formatShortDate, getGreeting } from "@/lib/utils";
import { Checkbox } from "@/components/ui/Checkbox";
import { PriorityPill } from "@/components/ui/PriorityPill";
import { AvatarGroup } from "@/components/ui/Avatar";
import { MessageSquare } from "lucide-react";

const ACCENT_TOP: Record<"blue" | "amber" | "emerald" | "purple", string> = {
  blue: "bg-[#3B82F6]",
  amber: "bg-[#D99B43]",
  emerald: "bg-[#3B9C73]",
  purple: "bg-[#9E7BE8]",
};

const CARD_ICON_COLOR: Record<"blue" | "amber" | "emerald" | "purple", string> = {
  blue: "text-[#529CCA]",
  amber: "text-[#D99B43]",
  emerald: "text-[#4DAB78]",
  purple: "text-[#A78BFA]",
};

export function HomeView() {
  const auth = useWorkspaceStore((s) => s.auth);
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const habits = useWorkspaceStore((s) => s.habits);
  const habitLogs = useWorkspaceStore((s) => s.habitLogs);
  const focusSessions = useWorkspaceStore((s) => s.focusSessions);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const setView = useWorkspaceStore((s) => s.setView);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const updatePlatformTask = useWorkspaceStore((s) => s.updatePlatformTask);
  const toggleSubtask = useWorkspaceStore((s) => s.toggleSubtask);
  const setSelectedEventId = useWorkspaceStore((s) => s.setSelectedEventId);
  const toggleHomeTask = useWorkspaceStore((s) => s.toggleHomeTask);
  const addHomeTask = useWorkspaceStore((s) => s.addHomeTask);
  const deleteHomeTask = useWorkspaceStore((s) => s.deleteHomeTask);
  const addCalendarEvent = useWorkspaceStore((s) => s.addCalendarEvent);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const isAdmin = auth.role === "admin";
  const assignedTeamTasks = isAdmin
    ? platformTasks
    : platformTasks.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (m) => m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
        )
      );
  const firstName = auth.user.name.split(" ")[0] || auth.user.name;

  const [taskFilter, setTaskFilter] = useState<"all" | "today" | "upcoming">("all");
  const [assignedFilter, setAssignedFilter] = useState<
    "all" | "active" | "due-soon" | "doubt-stuck" | "done"
  >("all");
  const [assignedSearch, setAssignedSearch] = useState("");
  const [expandedSubtaskIds, setExpandedSubtaskIds] = useState<string[]>([]);
  const [addingTask, setAddingTask] = useState(false);

  function toggleExpandedSubtasks(taskId: string) {
    setExpandedSubtaskIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId]
    );
  }
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<PriorityLevel>("Medium");

  const [addingEvent, setAddingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const todayIso = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
  const [newEventDate, setNewEventDate] = useState(todayIso);
  const [newEventHour, setNewEventHour] = useState("13");

  const seenStorageKey = `nuvio-home-seen-msgs-${(auth.email || auth.user.name).toLowerCase()}`;
  const [seenMsgIds, setSeenMsgIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(seenStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSeenMsgIds(parsed);
      } else {
        setSeenMsgIds([]);
      }
    } catch {
      setSeenMsgIds([]);
    }
  }, [seenStorageKey]);

  function markMessagesSeen(ids: string[]) {
    if (ids.length === 0) return;
    setSeenMsgIds((prev) => {
      const next = Array.from(new Set([...prev, ...ids])).slice(-200);
      try {
        window.localStorage.setItem(seenStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  const now = new Date();
  const greeting = getGreeting(now);
  const dateLabel = formatHeaderDate(now);

  // Daily Summary KPI calculations (based on real assigned tasks)
  const totalAssigned = assignedTeamTasks.length;
  const doneAssignedCount = assignedTeamTasks.filter((t) => t.status === "Done").length;
  const openAssignedCount = totalAssigned - doneAssignedCount;
  const overdueAssignedCount = assignedTeamTasks.filter(
    (t) => t.status !== "Done" && Boolean(t.dueDate) && t.dueDate < todayIso
  ).length;
  const dueTodayCount = assignedTeamTasks.filter(
    (t) => t.status !== "Done" && t.dueDate === todayIso
  ).length;
  const dueSoonUrgentCount = overdueAssignedCount + dueTodayCount;
  const doubtStuckCount = assignedTeamTasks.filter(
    (t) => t.status === "Doubt" || t.status === "Stuck"
  ).length;
  const completionPct =
    totalAssigned > 0 ? Math.round((doneAssignedCount / totalAssigned) * 100) : 0;

  const plus3 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  const plus3Iso = `${plus3.getFullYear()}-${String(plus3.getMonth() + 1).padStart(2, "0")}-${String(plus3.getDate()).padStart(2, "0")}`;
  const dueSoonFilterCount = assignedTeamTasks.filter(
    (t) => t.status !== "Done" && Boolean(t.dueDate) && t.dueDate <= plus3Iso
  ).length;

  const assignedQuery = assignedSearch.trim().toLowerCase();
  const visibleAssignedTasks = assignedTeamTasks.filter((t) => {
    if (assignedFilter === "active" && t.status === "Done") return false;
    if (
      assignedFilter === "due-soon" &&
      !(t.status !== "Done" && Boolean(t.dueDate) && t.dueDate <= plus3Iso)
    ) {
      return false;
    }
    if (
      assignedFilter === "doubt-stuck" &&
      t.status !== "Doubt" &&
      t.status !== "Stuck"
    ) {
      return false;
    }
    if (assignedFilter === "done" && t.status !== "Done") return false;

    if (assignedQuery) {
      const projName =
        projects.find((p) => p.id === t.projectId)?.name.toLowerCase() ?? "";
      const members = (t.assignees?.length ? t.assignees : [t.assignee])
        .map((m) => m.name.toLowerCase())
        .join(" ");
      return (
        t.title.toLowerCase().includes(assignedQuery) ||
        projName.includes(assignedQuery) ||
        members.includes(assignedQuery) ||
        t.status.toLowerCase().includes(assignedQuery)
      );
    }
    return true;
  });

  function jumpToFilter(
    next: "all" | "active" | "due-soon" | "doubt-stuck" | "done"
  ) {
    setAssignedFilter(next);
    document
      .getElementById("assigned-tasks-section")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Unread Admin check-ins & latest replies from other members in assigned task chats
  const adminNames = new Set(
    teamMembers
      .filter((m) => m.role === "Admin")
      .map((m) => m.name.trim().toLowerCase())
  );
  const myNameLower = auth.user.name.trim().toLowerCase();
  const seenSet = new Set(seenMsgIds);

  const unreadAlerts = assignedTeamTasks
    .map((task) => {
      const latest = [...task.messages]
        .reverse()
        .find((m) => m.kind !== "system");
      if (!latest) return null;
      if (latest.author.trim().toLowerCase() === myNameLower) return null;
      if (seenSet.has(latest.id)) return null;
      const fromAdmin = adminNames.has(latest.author.trim().toLowerCase());
      const isNudge =
        fromAdmin && latest.text.toLowerCase().includes("admin check-in");
      return {
        taskId: task.id,
        taskTitle: task.title,
        msgId: latest.id,
        author: latest.author,
        initials: latest.initials,
        color: latest.color,
        time: latest.time,
        text: latest.text,
        fromAdmin,
        isNudge,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => Number(b.isNudge) - Number(a.isNudge) || Number(b.fromAdmin) - Number(a.fromAdmin));

  const filteredTasks = homeTasks.filter((t) => {
    if (taskFilter === "today") return t.dueBucket === "today";
    if (taskFilter === "upcoming") return t.dueBucket === "upcoming";
    return true;
  });

  // Combine real calendar events + real assigned task deadlines sorted by date
  const realEvents = calendarEvents
    .filter((e) => Boolean(e.date))
    .map((e) => ({
      kind: "event" as const,
      id: e.id,
      date: e.date ?? todayIso,
      subtitle: `${formatShortDate(e.date ?? todayIso)} • ${e.timeRange}`,
      title: e.title,
      barColor: "bg-[#244E75]",
    }));
  const realDeadlines = assignedTeamTasks
    .filter((t) => t.status !== "Done" && Boolean(t.dueDate))
    .map((t) => ({
      kind: "task" as const,
      id: t.id,
      date: t.dueDate,
      subtitle: `Due ${formatShortDate(t.dueDate)} • ${t.status}`,
      title: t.title,
      barColor:
        t.status === "Stuck"
          ? "bg-[#3D2222]"
          : t.status === "Doubt"
          ? "bg-[#2D243B]"
          : "bg-[#1C3829]",
    }));
  const homeEventList = [...realEvents, ...realDeadlines]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  const focusSessionsToday = focusSessions.filter((s) =>
    s.completedAt.startsWith("Today")
  );
  const focusMinutesToday = focusSessionsToday.reduce(
    (sum, s) => sum + (s.minutes || 0),
    0
  );
  const completedHabitIdsToday = new Set(habitLogs[todayIso] ?? []);
  const habitsDoneToday = habits.filter((h) =>
    completedHabitIdsToday.has(h.id)
  ).length;
  const habitsPct =
    habits.length > 0 ? Math.round((habitsDoneToday / habits.length) * 100) : 0;
  const nextUpItem = homeEventList[0] ?? null;

  const quickAccessCards: {
    id: string;
    title: string;
    subtitle: string;
    accent: "blue" | "amber" | "emerald" | "purple";
    onClick: () => void;
    icon: React.ReactNode;
  }[] = [
    {
      id: "qa-tasks",
      title: "My Tasks",
      subtitle:
        totalAssigned === 0
          ? "No tasks assigned"
          : openAssignedCount === 0
          ? "All tasks completed"
          : overdueAssignedCount > 0
          ? `${openAssignedCount} open • ${overdueAssignedCount} overdue`
          : `${openAssignedCount} open task${openAssignedCount === 1 ? "" : "s"}`,
      accent: "blue",
      onClick: () => setView("tasks"),
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      id: "qa-chats",
      title: "Group Chats",
      subtitle:
        totalAssigned === 0
          ? "No chats yet"
          : unreadAlerts.length > 0
          ? `${unreadAlerts.length} unread • ${totalAssigned} chat${totalAssigned === 1 ? "" : "s"}`
          : `${totalAssigned} active chat${totalAssigned === 1 ? "" : "s"}`,
      accent: "amber",
      onClick: () => setView("group-chats"),
      icon: <MessageSquare className="h-4 w-4" />,
    },
    {
      id: "qa-calendar",
      title: "Calendar",
      subtitle:
        homeEventList.length > 0
          ? `${homeEventList.length} upcoming • ${formatShortDate(homeEventList[0].date)}`
          : "No upcoming events",
      accent: "emerald",
      onClick: () => setView("calendar"),
      icon: <Calendar className="h-4 w-4" />,
    },
    {
      id: "qa-timer",
      title: "Focus Timer",
      subtitle:
        focusMinutesToday > 0
          ? `${focusMinutesToday} min focused today`
          : "Start a focus session",
      accent: "purple",
      onClick: () => setView("timer"),
      icon: <Timer className="h-4 w-4" />,
    },
  ];

  function submitTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addHomeTask(newTaskTitle, newTaskPriority);
    setNewTaskTitle("");
    setAddingTask(false);
  }

  function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const hour = Number(newEventHour) || 13;
    addCalendarEvent({
      title: newEventTitle,
      date: newEventDate || todayIso,
      startHour: hour,
      durationHours: 1,
      location: "Online / Meet",
      color: "blue",
      tag: "Meeting",
    });
    setNewEventTitle("");
    setAddingEvent(false);
    pushToast("Event added to calendar");
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-4 sm:px-8 lg:px-10 py-6 sm:py-10 pb-8">
      <div className="mx-auto max-w-[920px]">
        {/* Greeting */}
        <h1 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.025em] leading-tight text-[#EBEBEB]">
          {greeting}, {firstName}
        </h1>
        <p className="mt-1.5 text-[13px] sm:text-[13.5px] leading-relaxed text-[#9B9A97]">
          {dateLabel} • Signed in as {auth.user.role} • Here&apos;s an overview of your day.
        </p>

        {/* My Daily Summary KPI Row */}
        <section
          aria-label="Daily task summary"
          className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
        >
          <button
            type="button"
            onClick={() => jumpToFilter("active")}
            className={cn(
              "group rounded-xl border bg-[#202020] p-3 text-left transition-colors hover:border-[#2383E2]/40 hover:bg-[#242424] sm:p-3.5",
              assignedFilter === "active"
                ? "border-[#2383E2]/60"
                : "border-white/[0.08]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#9B9A97]">
                Open Tasks
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D2D3E] text-[#529CCA]">
                <ListTodo className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-[22px] font-bold leading-none tracking-tight text-[#EBEBEB] tabular-nums">
              {openAssignedCount}
            </p>
            <p className="mt-1.5 text-[10.5px] text-[#6E6E6E]">
              {openAssignedCount === 0
                ? "All caught up"
                : `${totalAssigned} total assigned`}
            </p>
          </button>

          <button
            type="button"
            onClick={() => jumpToFilter("due-soon")}
            className={cn(
              "group rounded-xl border bg-[#202020] p-3 text-left transition-colors hover:border-[#D99B43]/40 hover:bg-[#242424] sm:p-3.5",
              assignedFilter === "due-soon"
                ? "border-[#D99B43]/60"
                : "border-white/[0.08]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#9B9A97]">
                Due Today / Late
              </span>
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                  overdueAssignedCount > 0
                    ? "bg-[#3D2222] text-[#E06C65]"
                    : "bg-[#3B2E1E] text-[#D99B43]"
                )}
              >
                <Clock className="h-3.5 w-3.5" />
              </span>
            </div>
            <p
              className={cn(
                "mt-2 text-[22px] font-bold leading-none tracking-tight tabular-nums",
                overdueAssignedCount > 0 ? "text-[#E06C65]" : "text-[#EBEBEB]"
              )}
            >
              {dueSoonUrgentCount}
            </p>
            <p className="mt-1.5 text-[10.5px] text-[#6E6E6E]">
              {dueSoonUrgentCount === 0
                ? "Nothing overdue"
                : `${overdueAssignedCount} overdue • ${dueTodayCount} today`}
            </p>
          </button>

          <button
            type="button"
            onClick={() => jumpToFilter("doubt-stuck")}
            className={cn(
              "group rounded-xl border bg-[#202020] p-3 text-left transition-colors hover:border-[#A78BFA]/40 hover:bg-[#242424] sm:p-3.5",
              assignedFilter === "doubt-stuck"
                ? "border-[#A78BFA]/60"
                : "border-white/[0.08]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#9B9A97]">
                Doubt / Stuck
              </span>
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                  doubtStuckCount > 0
                    ? "bg-[#2D243B] text-[#A78BFA]"
                    : "bg-[#262626] text-[#9B9A97]"
                )}
              >
                <AlertCircle className="h-3.5 w-3.5" />
              </span>
            </div>
            <p
              className={cn(
                "mt-2 text-[22px] font-bold leading-none tracking-tight tabular-nums",
                doubtStuckCount > 0 ? "text-[#A78BFA]" : "text-[#EBEBEB]"
              )}
            >
              {doubtStuckCount}
            </p>
            <p className="mt-1.5 text-[10.5px] text-[#6E6E6E]">
              {doubtStuckCount === 0 ? "No active blockers" : "Waiting in chat"}
            </p>
          </button>

          <button
            type="button"
            onClick={() => jumpToFilter("done")}
            className={cn(
              "group rounded-xl border bg-[#202020] p-3 text-left transition-colors hover:border-[#4DAB78]/40 hover:bg-[#242424] sm:p-3.5",
              assignedFilter === "done"
                ? "border-[#4DAB78]/60"
                : "border-white/[0.08]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#9B9A97]">
                Completed
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1C3829] text-[#4DAB78]">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-[22px] font-bold leading-none tracking-tight text-[#4DAB78] tabular-nums">
              {completionPct}%
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-[#4DAB78] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <span className="shrink-0 text-[10px] text-[#6E6E6E] tabular-nums">
                {doneAssignedCount}/{totalAssigned}
              </span>
            </div>
          </button>
        </section>

        {/* Unread Messages & Admin Check-in Banner */}
        {unreadAlerts.length > 0 && (
          <section
            aria-label="Unread messages and Admin check-ins"
            className="mt-4 overflow-hidden rounded-xl border border-white/[0.08] bg-[#202020]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#EBEBEB]">
                <BellRing className="h-3.5 w-3.5 text-[#D99B43]" />
                <span>
                  {unreadAlerts.some((a) => a.isNudge)
                    ? "Admin check-in & unread replies"
                    : "Unread chat replies"}
                </span>
                <span className="rounded-full bg-[#3B2E1E] px-2 py-0.5 text-[10px] font-semibold text-[#D99B43] tabular-nums">
                  {unreadAlerts.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => markMessagesSeen(unreadAlerts.map((a) => a.msgId))}
                className="text-[11px] font-medium text-[#9B9A97] hover:text-[#EBEBEB]"
              >
                Mark all read
              </button>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {unreadAlerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.msgId}
                  className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: alert.color }}
                    >
                      {alert.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] font-semibold text-[#EBEBEB]">
                          {alert.author}
                        </span>
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                            alert.isNudge
                              ? "bg-[#3B2E1E] text-[#D99B43]"
                              : alert.fromAdmin
                              ? "bg-[#1D2D3E] text-[#529CCA]"
                              : "bg-[#262626] text-[#9B9A97]"
                          )}
                        >
                          {alert.isNudge
                            ? "Admin Nudge"
                            : alert.fromAdmin
                            ? "Admin"
                            : "Team"}
                        </span>
                        <span className="truncate text-[11px] text-[#6E6E6E]">
                          on {alert.taskTitle} • {alert.time}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[#9B9A97]">
                        {alert.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        markMessagesSeen([alert.msgId]);
                        setActiveGroupChatTaskId(alert.taskId);
                        setView("group-chats");
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-[#2383E2] px-2.5 text-[11px] font-medium text-white hover:bg-[#1B72C7]"
                    >
                      <MessageSquare className="h-3 w-3" />
                      Reply in Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => markMessagesSeen([alert.msgId])}
                      aria-label={`Dismiss reply on ${alert.taskTitle}`}
                      title="Dismiss"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {unreadAlerts.length > 3 && (
              <div className="border-t border-white/[0.05] px-3.5 py-2 text-right">
                <button
                  type="button"
                  onClick={() => setView("group-chats")}
                  className="text-[11px] font-medium text-[#529CCA] hover:underline"
                >
                  View {unreadAlerts.length - 3} more in Group Chats →
                </button>
              </div>
            )}
          </section>
        )}

        {/* Quick Access (replaces static dummy Recently visited cards) */}
        <section className="mt-7">
          <div className="mb-3 flex items-center gap-1.5 text-[12.5px] font-medium text-[#9B9A97]">
            <Compass className="h-3.5 w-3.5" />
            <span>Quick access</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {quickAccessCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className="group overflow-hidden rounded-lg border border-white/[0.08] bg-[#242424] text-left transition-colors hover:bg-[#2A2A2A]"
              >
                <div className={cn("h-2.5 w-full", ACCENT_TOP[card.accent])} />
                <div className="p-3 sm:p-3.5">
                  <div className={cn("mb-2.5", CARD_ICON_COLOR[card.accent])}>
                    {card.icon}
                  </div>
                  <p className="text-[13px] font-semibold text-[#EBEBEB] truncate group-hover:text-white">
                    {card.title}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6E6E6E] truncate">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Assigned Team Tasks (Admin-assigned tasks visible immediately on dashboard) */}
        <section
          id="assigned-tasks-section"
          className="mt-6 scroll-mt-4 rounded-xl border border-white/[0.08] bg-[#202020] p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-[#EBEBEB]">
                <CheckSquare className="h-4 w-4 text-[#2383E2]" />
                {isAdmin ? "Assigned team tasks" : "Tasks assigned to me"}
                <span className="rounded-full bg-[#1D2D3E] px-2 py-0.5 text-[10.5px] font-semibold text-[#529CCA]">
                  {assignedTeamTasks.length}
                </span>
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[#6E6E6E]">
                {isAdmin
                  ? "Track tasks assigned to your team members and open any group chat for Admin Oversight."
                  : "Tasks assigned by Admin appear here with their shared team group chat."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView(isAdmin ? "admin" : "tasks")}
              className="rounded px-2 py-1 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#1D2D3E]"
            >
              {isAdmin ? "Assign new task →" : "Open Tasks & Projects →"}
            </button>
          </div>

          {assignedTeamTasks.length > 0 && (
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {(
                  [
                    { id: "all", label: "All", count: totalAssigned },
                    { id: "active", label: "Active", count: openAssignedCount },
                    { id: "due-soon", label: "Due Soon", count: dueSoonFilterCount },
                    { id: "doubt-stuck", label: "Doubt / Stuck", count: doubtStuckCount },
                    { id: "done", label: "Done", count: doneAssignedCount },
                  ] as const
                ).map((tab) => {
                  const active = assignedFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAssignedFilter(tab.id)}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap",
                        active
                          ? "border-[#2383E2]/40 bg-[#1D2D3E] text-[#529CCA]"
                          : "border-white/[0.08] bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                      )}
                    >
                      <span>{tab.label}</span>
                      <span className="tabular-nums opacity-80">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex h-8 w-full sm:w-[210px] shrink-0 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#191919] px-2.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]" />
                <input
                  type="text"
                  value={assignedSearch}
                  onChange={(e) => setAssignedSearch(e.target.value)}
                  placeholder="Search assigned tasks..."
                  className="w-full bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
                />
                {assignedSearch && (
                  <button
                    type="button"
                    onClick={() => setAssignedSearch("")}
                    aria-label="Clear search"
                    className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {assignedTeamTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-[12px] text-[#6E6E6E]">
              {isAdmin
                ? "No team tasks assigned yet. Use Admin & Ops to assign a task and start a group chat."
                : "No tasks assigned to you yet."}
            </div>
          ) : visibleAssignedTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-[12px] text-[#6E6E6E]">
              <p>No tasks match the current filter or search.</p>
              <button
                type="button"
                onClick={() => {
                  setAssignedFilter("all");
                  setAssignedSearch("");
                }}
                className="mt-2 rounded-md border border-white/10 bg-[#242424] px-2.5 py-1 text-[11px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
              >
                Show all tasks
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {visibleAssignedTasks.map((task) => {
                const members = task.assignees?.length ? task.assignees : [task.assignee];
                const proj = projects.find((p) => p.id === task.projectId);
                const isDone = task.status === "Done";
                const subtasks = task.subtasks ?? [];
                const completedSubtasks = subtasks.filter((st) => st.completed).length;
                const subtaskPct =
                  subtasks.length > 0
                    ? Math.round((completedSubtasks / subtasks.length) * 100)
                    : 0;
                const isExpanded = expandedSubtaskIds.includes(task.id);

                return (
                  <div key={task.id} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <Checkbox
                          checked={isDone}
                          onChange={() =>
                            updatePlatformTask(task.id, {
                              status: isDone ? "In Progress" : "Done",
                            })
                          }
                          ariaLabel={task.title}
                        />
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => {
                              setView("tasks");
                              setActiveTaskId(task.id);
                            }}
                            className="max-w-full text-left"
                          >
                            <p
                              className={cn(
                                "truncate text-[13px] font-medium hover:underline",
                                isDone ? "line-through text-[#6E6E6E]" : "text-[#EBEBEB]"
                              )}
                            >
                              {task.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6E6E6E] truncate">
                              {proj ? `${proj.name} • ` : ""}
                              Due {formatShortDate(task.dueDate)} • {members.length} assigned
                            </p>
                          </button>

                          {subtasks.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleExpandedSubtasks(task.id)}
                              aria-expanded={isExpanded}
                              className="mt-1.5 flex w-full max-w-[240px] items-center gap-2 text-left text-[10.5px] text-[#9B9A97] hover:text-[#EBEBEB]"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-3 w-3 shrink-0" />
                              ) : (
                                <ChevronRight className="h-3 w-3 shrink-0" />
                              )}
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#2B2B2B]">
                                <div
                                  className={cn(
                                    "h-full rounded-full transition-all duration-300",
                                    completedSubtasks === subtasks.length
                                      ? "bg-[#4DAB78]"
                                      : "bg-[#2383E2]"
                                  )}
                                  style={{ width: `${subtaskPct}%` }}
                                />
                              </div>
                              <span className="shrink-0 tabular-nums font-medium">
                                {completedSubtasks}/{subtasks.length}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <AvatarGroup
                        size="xs"
                        members={members.slice(0, 4).map((m) => ({
                          initials: m.initials,
                          color: m.color,
                          name: `${m.name} (${m.role})`,
                        }))}
                        extraCount={Math.max(0, members.length - 4)}
                      />
                      {!isDone && <PriorityPill priority={task.priority} />}
                      <select
                        aria-label={`Change status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          updatePlatformTask(task.id, {
                            status: e.target.value as TaskStatus,
                          })
                        }
                        className={cn(
                          "h-6 rounded-full border border-transparent px-2 text-[10.5px] font-medium outline-none cursor-pointer",
                          TASK_STATUS_STYLE[task.status]
                        )}
                      >
                        {TASK_STATUS_OPTIONS.map((st) => (
                          <option
                            key={st}
                            value={st}
                            className="bg-[#242424] text-[#EBEBEB]"
                          >
                            {st}
                          </option>
                        ))}
                      </select>
                      {!isAdmin &&
                        !isDone &&
                        task.status !== "Doubt" &&
                        task.status !== "Stuck" && (
                          <button
                            type="button"
                            onClick={() => {
                              updatePlatformTask(task.id, { status: "Doubt" });
                              setActiveGroupChatTaskId(task.id);
                              setView("group-chats");
                              pushToast(
                                `Marked "${task.title}" as Doubt — explain your blocker in chat`
                              );
                            }}
                            title="Mark task as Doubt and open group chat for Admin help"
                            className="inline-flex items-center gap-1 rounded-md border border-[#A78BFA]/30 bg-[#2D243B] px-2.5 py-1 text-[11px] font-medium text-[#A78BFA] hover:opacity-90"
                          >
                            <HelpCircle className="h-3 w-3" />
                            Ask Help
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGroupChatTaskId(task.id);
                          setView("group-chats");
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 py-1 text-[11px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
                      >
                        <MessageSquare className="h-3 w-3" />
                        Chat ({task.messages.length})
                      </button>
                    </div>
                    </div>

                    {isExpanded && subtasks.length > 0 && (
                      <div className="ml-7 mt-2 space-y-1.5 rounded-lg border border-white/[0.06] bg-[#242424] px-3 py-2">
                        {subtasks.map((st) => (
                          <div
                            key={st.id}
                            className="flex items-center gap-2 text-[12px]"
                          >
                            <Checkbox
                              checked={st.completed}
                              onChange={() => toggleSubtask(task.id, st.id)}
                              ariaLabel={st.title}
                            />
                            <span
                              className={cn(
                                "min-w-0 flex-1 truncate",
                                st.completed
                                  ? "line-through text-[#6E6E6E]"
                                  : "text-[#EBEBEB]"
                              )}
                            >
                              {st.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Personal Today's Focus Strip */}
        <section
          aria-label="Personal focus strip"
          className="mt-6 grid grid-cols-1 divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08] bg-[#202020] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <button
            type="button"
            onClick={() => setView("habits")}
            className="flex items-center gap-3 p-3.5 text-left transition-colors hover:bg-[#242424]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B2E1E] text-[#D99B43]">
              <Flame className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-[#9B9A97]">
                  Habits today
                </span>
                <span className="text-[11px] font-semibold text-[#EBEBEB] tabular-nums">
                  {habitsDoneToday}/{habits.length}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#2B2B2B]">
                <div
                  className="h-full rounded-full bg-[#4DAB78] transition-all duration-300"
                  style={{ width: `${habitsPct}%` }}
                />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setView("timer")}
            className="flex items-center gap-3 p-3.5 text-left transition-colors hover:bg-[#242424]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2D243B] text-[#A78BFA]">
              <Timer className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-medium text-[#9B9A97]">
                Focus today
              </p>
              <p className="mt-0.5 truncate text-[12.5px] font-semibold text-[#EBEBEB] tabular-nums">
                {focusMinutesToday > 0
                  ? `${focusMinutesToday} min • ${focusSessionsToday.length} session${focusSessionsToday.length === 1 ? "" : "s"}`
                  : "Start Pomodoro →"}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!nextUpItem) {
                setView("calendar");
              } else if (nextUpItem.kind === "event") {
                setSelectedEventId(nextUpItem.id);
                setView("calendar");
              } else {
                setView("tasks");
                setActiveTaskId(nextUpItem.id);
              }
            }}
            className="flex items-center gap-3 p-3.5 text-left transition-colors hover:bg-[#242424]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D2D3E] text-[#529CCA]">
              <Calendar className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-medium text-[#9B9A97]">
                Next up
              </p>
              <p className="mt-0.5 truncate text-[12.5px] font-semibold text-[#EBEBEB]">
                {nextUpItem
                  ? `${nextUpItem.title} (${formatShortDate(nextUpItem.date)})`
                  : "Schedule is clear"}
              </p>
            </div>
          </button>
        </section>

        {/* Two-column widget row */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Upcoming events widget */}
          <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-[#EBEBEB]">
                <Calendar className="h-4 w-4 text-[#529CCA]" />
                Upcoming events
              </h2>
              <button
                type="button"
                onClick={() => setAddingEvent((v) => !v)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                {addingEvent ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                {addingEvent ? "Cancel" : "Add event"}
              </button>
            </div>

            {addingEvent && (
              <form
                onSubmit={submitEvent}
                className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-[#242424] p-2.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="Event title..."
                  className="h-8 min-w-[140px] flex-1 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
                />
                <input
                  type="date"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="h-8 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                />
                <select
                  value={newEventHour}
                  onChange={(e) => setNewEventHour(e.target.value)}
                  className="h-8 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                >
                  <option value="9">9:00 AM</option>
                  <option value="11">11:00 AM</option>
                  <option value="13">1:00 PM</option>
                  <option value="15">3:00 PM</option>
                  <option value="17">5:00 PM</option>
                </select>
                <button
                  type="submit"
                  className="h-8 rounded bg-[#2383E2] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  Save
                </button>
              </form>
            )}

            {homeEventList.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/[0.08] py-8 text-center text-[12px] text-[#6E6E6E]">
                No upcoming events or deadlines yet. Click &ldquo;Add event&rdquo; or open Calendar.
              </p>
            ) : (
              <div className="space-y-3">
                {homeEventList.map((evt) => (
                  <button
                    key={`${evt.kind}-${evt.id}`}
                    type="button"
                    onClick={() => {
                      if (evt.kind === "event") {
                        setSelectedEventId(evt.id);
                        setView("calendar");
                      } else {
                        setView("tasks");
                        setActiveTaskId(evt.id);
                      }
                    }}
                    className="block w-full text-left group"
                  >
                    <p className="mb-1 text-[10.5px] font-medium text-[#9B9A97] tabular-nums">
                      {evt.subtitle}
                    </p>
                    <div
                      className={cn(
                        "flex h-9 items-center justify-between rounded-md px-3 text-[12.5px] font-medium text-[#EBEBEB] transition-opacity group-hover:opacity-90",
                        evt.barColor
                      )}
                    >
                      <span className="truncate">{evt.title}</span>
                      {evt.kind === "event" ? (
                        <Video className="ml-2 h-3.5 w-3.5 shrink-0 opacity-75" />
                      ) : (
                        <CheckSquare className="ml-2 h-3.5 w-3.5 shrink-0 opacity-75" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* My tasks widget */}
          <section className="flex flex-col rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-[#EBEBEB]">
                <CheckSquare className="h-4 w-4 text-[#9B9A97]" />
                My tasks
              </h2>
            </div>

            <div className="mb-3 flex items-center gap-4 border-b border-white/[0.06] pb-2 text-[12px]">
              {(["all", "today", "upcoming"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTaskFilter(tab)}
                  className={cn(
                    "capitalize transition-colors",
                    taskFilter === tab
                      ? "font-semibold text-[#EBEBEB]"
                      : "text-[#6E6E6E] hover:text-[#9B9A97]"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex-1 divide-y divide-white/[0.05]">
              {filteredTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/[0.08] py-8 text-center text-[12px] text-[#6E6E6E]">
                  No personal tasks yet. Click &ldquo;Add a task&rdquo; below to add one.
                </p>
              ) : (
                filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center justify-between gap-2.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Checkbox
                      checked={task.completed}
                      onChange={() => toggleHomeTask(task.id)}
                      ariaLabel={task.title}
                    />
                    <span
                      className={cn(
                        "truncate text-[12.5px]",
                        task.completed
                          ? "line-through text-[#6E6E6E]"
                          : "text-[#EBEBEB]"
                      )}
                    >
                      {task.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <PriorityPill priority={task.completed ? "Done" : task.priority} />
                    {!task.completed && (
                      <span className="min-w-[54px] text-right text-[11px] text-[#6E6E6E]">
                        {task.dueLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteHomeTask(task.id)}
                      aria-label="Delete task"
                      className="hidden rounded p-0.5 text-[#6E6E6E] hover:text-[#E06C65] group-hover:inline-flex"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                ))
              )}
            </div>

            {addingTask ? (
              <form
                onSubmit={submitTask}
                className="mt-2.5 flex items-center gap-2 rounded-md border border-white/10 bg-[#191919] px-2.5 py-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Task title..."
                  className="flex-1 bg-transparent text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
                />
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as PriorityLevel)}
                  className="rounded bg-[#242424] px-1.5 py-0.5 text-[11px] text-[#EBEBEB] outline-none"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <button
                  type="submit"
                  className="rounded bg-[#2383E2] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingTask(false)}
                  className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingTask(true)}
                className="mt-2.5 flex items-center gap-1.5 rounded px-1 py-1 text-[12px] text-[#6E6E6E] hover:bg-[#2A2A2A] hover:text-[#EBEBEB] transition-colors w-fit"
              >
                <Plus className="h-3.5 w-3.5" />
                Add a task
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
