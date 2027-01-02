"use client";

import { useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  FileText,
  History,
  Plus,
  Target,
  Trash2,
  Users,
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
  const recentlyVisited = useWorkspaceStore((s) => s.recentlyVisited);
  const auth = useWorkspaceStore((s) => s.auth);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const setView = useWorkspaceStore((s) => s.setView);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const updatePlatformTask = useWorkspaceStore((s) => s.updatePlatformTask);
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
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<PriorityLevel>("Medium");

  const [addingEvent, setAddingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const todayIso = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
  const [newEventDate, setNewEventDate] = useState(todayIso);
  const [newEventHour, setNewEventHour] = useState("13");

  const now = new Date();
  const greeting = getGreeting(now);
  const dateLabel = formatHeaderDate(now);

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

        {/* Recently visited */}
        <section className="mt-9">
          <div className="mb-3 flex items-center gap-1.5 text-[12.5px] font-medium text-[#9B9A97]">
            <History className="h-3.5 w-3.5" />
            <span>Recently visited</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyVisited.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setView(card.targetView, card.targetPageId)}
                className="group overflow-hidden rounded-lg border border-white/[0.08] bg-[#242424] text-left transition-colors hover:bg-[#2A2A2A]"
              >
                <div className={cn("h-2.5 w-full", ACCENT_TOP[card.accent])} />
                <div className="p-3.5">
                  <div className={cn("mb-3", CARD_ICON_COLOR[card.accent])}>
                    {card.icon === "doc" && <FileText className="h-4 w-4" />}
                    {card.icon === "wiki" && <BookOpen className="h-4 w-4" />}
                    {card.icon === "users" && <Users className="h-4 w-4" />}
                    {card.icon === "target" && <Target className="h-4 w-4" />}
                  </div>
                  <p className="text-[13px] font-semibold text-[#EBEBEB] truncate group-hover:text-white">
                    {card.title}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6E6E6E]">
                    {card.updatedLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Assigned Team Tasks (Admin-assigned tasks visible immediately on dashboard) */}
        <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#202020] p-4">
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

          {assignedTeamTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-[12px] text-[#6E6E6E]">
              {isAdmin
                ? "No team tasks assigned yet. Use Admin & Ops to assign a task and start a group chat."
                : "No tasks assigned to you yet."}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {assignedTeamTasks.map((task) => {
                const members = task.assignees?.length ? task.assignees : [task.assignee];
                const proj = projects.find((p) => p.id === task.projectId);
                const isDone = task.status === "Done";

                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                  >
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
                      <button
                        type="button"
                        onClick={() => {
                          setView("tasks");
                          setActiveTaskId(task.id);
                        }}
                        className="min-w-0 text-left"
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
                );
              })}
            </div>
          )}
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
              {filteredTasks.map((task) => (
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
              ))}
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
