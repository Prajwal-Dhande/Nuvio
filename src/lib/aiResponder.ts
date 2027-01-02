import {
  CalendarEvent,
  ChatMessage,
  ChatSection,
  ChatSourcePill,
  FocusSession,
  HabitItem,
  HomeTask,
  LibraryItem,
  MeetingActionItem,
  PlatformTask,
  ProjectItem,
  TeamMember,
  TranscriptEntry,
  WorkspacePage,
  UserRole,
} from "@/store/types";
import { formatShortDate, generateId } from "@/lib/utils";
import { toDateKey } from "@/lib/productivity";

export interface WorkspaceAIContext {
  tasks: HomeTask[];
  platformTasks: PlatformTask[];
  teamMembers: TeamMember[];
  projects: ProjectItem[];
  calendarEvents: CalendarEvent[];
  libraryItems: LibraryItem[];
  meetingActions: MeetingActionItem[];
  discussionNotes: string[];
  transcript: TranscriptEntry[];
  habits: HabitItem[];
  habitLogs: Record<string, string[]>;
  focusSessions: FocusSession[];
  pages: WorkspacePage[];
  userName: string;
  userRole: UserRole;
  sourceFilter: "All sources" | "Docs" | "Meetings" | "Tasks";
}

export const SUGGESTED_AI_PROMPTS = [
  "Summarize my tasks",
  "Who is Doubt or Stuck?",
  "What's due soon?",
  "Summarize latest chats",
  "Search Library items",
  "My habits & focus today",
];

function getVisibleTasks(ctx: WorkspaceAIContext): PlatformTask[] {
  if (ctx.userRole === "admin") return ctx.platformTasks;
  const me = ctx.userName.trim().toLowerCase();
  return ctx.platformTasks.filter((t) =>
    (t.assignees?.length ? t.assignees : [t.assignee]).some(
      (m) => m.name.trim().toLowerCase() === me
    )
  );
}

function getTaskMembersLabel(t: PlatformTask): string {
  const list = t.assignees?.length ? t.assignees : [t.assignee];
  return list.map((m) => m.name).join(", ");
}

export function buildWorkspaceContextSummary(ctx: WorkspaceAIContext): string {
  const todayIso = toDateKey(new Date());
  const visibleTasks = getVisibleTasks(ctx);
  const activeLib = ctx.libraryItems.filter((i) => !i.archived);
  const lines: string[] = [
    `Date: ${todayIso}`,
    `User: ${ctx.userName} (${ctx.userRole})`,
    `Projects: ${ctx.projects.map((p) => p.name).join(", ") || "None"}`,
    `Team members: ${ctx.teamMembers.map((m) => `${m.name} (${m.role})`).join(", ") || "None"}`,
    `Assigned tasks (${visibleTasks.length}):`,
  ];

  for (const t of visibleTasks.slice(0, 25)) {
    const subs = t.subtasks ?? [];
    const doneSubs = subs.filter((s) => s.completed).length;
    const lastMsg = [...t.messages].reverse().find((m) => m.kind !== "system");
    lines.push(
      `- [${t.status}] "${t.title}" | Priority: ${t.priority} | Due: ${t.dueDate} | Members: ${getTaskMembersLabel(t)} | Subtasks: ${doneSubs}/${subs.length}${lastMsg ? ` | Last msg (${lastMsg.author}): ${lastMsg.text.slice(0, 120)}` : ""}`
    );
  }

  lines.push(`Personal tasks (${ctx.tasks.length}):`);
  for (const h of ctx.tasks.slice(0, 15)) {
    lines.push(`- [${h.completed ? "Done" : "Open"}] "${h.title}" (${h.priority})`);
  }

  lines.push(`Library records (${activeLib.length}):`);
  for (const i of activeLib.slice(0, 20)) {
    lines.push(
      `- [${i.status}] "${i.name}" | Priority: ${i.priority} | Owner: ${i.ownerName} | Tags: ${i.tags.join(", ")}${i.dueDate ? ` | Due: ${i.dueDate}` : ""}`
    );
  }

  lines.push(`Calendar events (${ctx.calendarEvents.length}):`);
  for (const e of ctx.calendarEvents.slice(0, 12)) {
    lines.push(`- ${e.date ?? todayIso} ${e.timeRange}: "${e.title}" (${e.location})`);
  }

  lines.push(
    `Meetings: ${ctx.transcript.length} transcript lines, ${ctx.discussionNotes.length} notes, ${ctx.meetingActions.length} action items.`
  );
  for (const a of ctx.meetingActions.slice(0, 10)) {
    lines.push(`- Action [${a.completed ? "Done" : "Open"}] ${a.owner}: ${a.text}`);
  }
  for (const n of ctx.discussionNotes.slice(0, 10)) {
    lines.push(`- Note: ${n}`);
  }

  const todayHabits = ctx.habitLogs[todayIso] ?? [];
  const focusToday = ctx.focusSessions.filter((s) =>
    s.completedAt.startsWith("Today")
  );
  lines.push(
    `Habits today: ${todayHabits.length}/${ctx.habits.length}. Focus today: ${focusToday.reduce((sum, s) => sum + s.minutes, 0)} min across ${focusToday.length} session(s).`
  );

  return lines.join("\n");
}

export function buildWorkspaceAIReply(
  prompt: string,
  ctx: WorkspaceAIContext
): ChatMessage {
  const cleanPrompt = prompt.trim();
  const q = cleanPrompt.toLowerCase();
  const todayIso = toDateKey(new Date());
  const visibleTasks = getVisibleTasks(ctx);
  const openTasks = visibleTasks.filter((t) => t.status !== "Done");
  const doneTasks = visibleTasks.filter((t) => t.status === "Done");
  const blockedTasks = visibleTasks.filter(
    (t) => t.status === "Doubt" || t.status === "Stuck"
  );
  const overdueTasks = openTasks.filter(
    (t) => Boolean(t.dueDate) && t.dueDate < todayIso
  );
  const dueTodayTasks = openTasks.filter((t) => t.dueDate === todayIso);
  const activeLib = ctx.libraryItems.filter((i) => !i.archived);
  const blockedLib = activeLib.filter((i) => i.status === "Blocked");
  const openPersonal = ctx.tasks.filter((t) => !t.completed);
  const openActions = ctx.meetingActions.filter((a) => !a.completed);

  const plus3 = new Date();
  plus3.setDate(plus3.getDate() + 3);
  const plus3Iso = toDateKey(plus3);

  const makeReply = (
    content: string,
    sources: ChatSourcePill[],
    sections: ChatSection[]
  ): ChatMessage => ({
    id: generateId("msg"),
    role: "assistant",
    content,
    sources,
    sections,
    reaction: null,
    createdAt: "Just now",
  });

  // 1. Blockers / Doubt / Stuck / Help
  if (
    /\b(doubt|stuck|block|blocker|blocked|help|issue|problem|risk)\b/.test(q)
  ) {
    const bullets = [
      ...blockedTasks.map((t) => {
        const lastMsg = [...t.messages].reverse().find((m) => m.kind !== "system");
        return {
          boldPrefix: `[${t.status}] ${t.title}:`,
          text: `${getTaskMembersLabel(t)} • Due ${formatShortDate(t.dueDate)}${
            lastMsg ? ` — Latest: "${lastMsg.text.slice(0, 90)}"` : ""
          }`,
        };
      }),
      ...blockedLib.map((i) => ({
        boldPrefix: `[Library Blocked] ${i.name}:`,
        text: `Owner: ${i.ownerName} • Due ${i.dueDate}`,
      })),
    ];

    return makeReply(
      bullets.length > 0
        ? `I found ${bullets.length} item${bullets.length === 1 ? "" : "s"} currently needing attention across your workspace:`
        : "Good news — no tasks are currently marked Doubt or Stuck, and no Library items are Blocked.",
      [
        {
          id: generateId("src"),
          title: ctx.userRole === "admin" ? "Admin Tracker" : "Tasks & Projects",
          color: "purple",
          targetView: ctx.userRole === "admin" ? "home" : "tasks",
        },
        {
          id: generateId("src"),
          title: "Group Chats",
          color: "blue",
          targetView: "group-chats",
        },
        {
          id: generateId("src"),
          title: "Library",
          color: "emerald",
          targetView: "library",
        },
      ],
      bullets.length > 0
        ? [{ heading: "Items Needing Attention", icon: "alert", bullets }]
        : [
            {
              heading: "Status Snapshot",
              icon: "check",
              bullets: [
                {
                  boldPrefix: "Active tasks:",
                  text: `${openTasks.length} open, ${overdueTasks.length} overdue, ${doneTasks.length} completed.`,
                },
              ],
            },
          ]
    );
  }

  // 2. Due soon / Overdue / Deadlines / Calendar / Schedule
  if (
    /\b(due|deadline|overdue|late|calendar|schedule|event|upcoming|tomorrow|today)\b/.test(
      q
    ) &&
    !/\b(habit|focus|timer|pomodoro)\b/.test(q)
  ) {
    const dueSoon = openTasks
      .filter((t) => Boolean(t.dueDate) && t.dueDate <= plus3Iso)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const events = [...ctx.calendarEvents]
      .filter((e) => Boolean(e.date))
      .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))
      .slice(0, 6);

    const sections: ChatSection[] = [];
    if (dueSoon.length > 0 || overdueTasks.length > 0) {
      sections.push({
        heading: "Overdue & Due Within 3 Days",
        icon: overdueTasks.length > 0 ? "alert" : "check",
        bullets: dueSoon.map((t) => ({
          boldPrefix: `${t.dueDate < todayIso ? "OVERDUE" : t.dueDate === todayIso ? "TODAY" : formatShortDate(t.dueDate)} • ${t.title}:`,
          text: `${t.status} • ${t.priority} priority • ${getTaskMembersLabel(t)}`,
        })),
      });
    }
    if (events.length > 0) {
      sections.push({
        heading: "Scheduled Calendar Events",
        icon: "sparkles",
        bullets: events.map((e) => ({
          boldPrefix: `${formatShortDate(e.date ?? todayIso)} (${e.timeRange}):`,
          text: `${e.title}${e.location ? ` — ${e.location}` : ""}`,
        })),
      });
    }

    return makeReply(
      `Here is your live schedule: ${overdueTasks.length} overdue task(s), ${dueTodayTasks.length} due today, ${dueSoon.length} due within 3 days, and ${events.length} scheduled calendar event(s).`,
      [
        {
          id: generateId("src"),
          title: "Calendar",
          color: "blue",
          targetView: "calendar",
        },
        {
          id: generateId("src"),
          title: "Tasks & Projects",
          color: "amber",
          targetView: "tasks",
        },
      ],
      sections.length > 0
        ? sections
        : [
            {
              heading: "All Clear",
              icon: "check",
              bullets: [
                {
                  boldPrefix: "Schedule:",
                  text: "No overdue tasks, deadlines in the next 3 days, or scheduled events yet.",
                },
              ],
            },
          ]
    );
  }

  // 3. Group chats / Replies / Messages / Nudge
  if (/\b(chat|chats|message|messages|reply|replies|nudge|conversation)\b/.test(q)) {
    const recentChats = visibleTasks
      .map((t) => {
        const last = [...t.messages].reverse().find((m) => m.kind !== "system");
        return last ? { task: t, msg: last } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 6);

    return makeReply(
      recentChats.length > 0
        ? `Here are the latest messages across ${recentChats.length} active task group chat${recentChats.length === 1 ? "" : "s"}:`
        : "No group chat messages have been posted yet on your visible tasks.",
      [
        {
          id: generateId("src"),
          title: "Task Group Chats",
          color: "blue",
          targetView: "group-chats",
        },
      ],
      recentChats.length > 0
        ? [
            {
              heading: "Latest Group Chat Updates",
              icon: "sparkles",
              bullets: recentChats.map(({ task, msg }) => ({
                boldPrefix: `${task.title} — ${msg.author} (${msg.time}):`,
                text: msg.text,
              })),
            },
          ]
        : [
            {
              heading: "Next Step",
              icon: "check",
              bullets: [
                {
                  boldPrefix: "Tip:",
                  text: "Assign a task to team members to start a shared group chat automatically.",
                },
              ],
            },
          ]
    );
  }

  // 4. Habits / Focus / Timer / Productivity
  if (/\b(habit|habits|focus|timer|pomodoro|xp|level|streak|productivity)\b/.test(q)) {
    const todayIds = new Set(ctx.habitLogs[todayIso] ?? []);
    const doneToday = ctx.habits.filter((h) => todayIds.has(h.id));
    const remaining = ctx.habits.filter((h) => !todayIds.has(h.id));
    const focusToday = ctx.focusSessions.filter((s) =>
      s.completedAt.startsWith("Today")
    );
    const totalMinutes = focusToday.reduce((sum, s) => sum + s.minutes, 0);

    return makeReply(
      `Today you've completed ${doneToday.length}/${ctx.habits.length} habits and logged ${totalMinutes} focus minute${totalMinutes === 1 ? "" : "s"} across ${focusToday.length} session${focusToday.length === 1 ? "" : "s"}.`,
      [
        {
          id: generateId("src"),
          title: "Habits",
          color: "amber",
          targetView: "habits",
        },
        {
          id: generateId("src"),
          title: "Focus Timer",
          color: "purple",
          targetView: "timer",
        },
      ],
      [
        {
          heading: "Habits & Deep Work",
          icon: "check",
          bullets: [
            {
              boldPrefix: "Completed habits:",
              text: doneToday.length
                ? doneToday.map((h) => h.title).join(", ")
                : "None checked off yet today.",
            },
            {
              boldPrefix: "Still remaining:",
              text: remaining.length
                ? remaining.map((h) => h.title).join(", ")
                : "All habits complete for today!",
            },
            {
              boldPrefix: "Focus sessions today:",
              text: focusToday.length
                ? focusToday.map((s) => `${s.label} (${s.minutes}m)`).join(", ")
                : "No sessions recorded yet — open Timer to start one.",
            },
          ],
        },
      ]
    );
  }

  // 5. Meetings / Transcript / Notetaker
  if (
    /\b(transcript|meeting|meetings|notetaker|sync|notes|action item)\b/.test(q)
  ) {
    const sections: ChatSection[] = [];
    if (ctx.transcript.length > 0) {
      sections.push({
        heading: "Recent Transcript Lines",
        icon: "sparkles",
        bullets: ctx.transcript.slice(-4).map((e) => ({
          boldPrefix: `${e.timestamp} ${e.speaker}:`,
          text: e.text,
        })),
      });
    }
    if (ctx.discussionNotes.length > 0) {
      sections.push({
        heading: "Discussion Notes",
        icon: "alert",
        bullets: ctx.discussionNotes.slice(0, 5).map((n) => ({ text: n })),
      });
    }
    if (ctx.meetingActions.length > 0) {
      sections.push({
        heading: `Action Items (${openActions.length} open)`,
        icon: "check",
        bullets: ctx.meetingActions.slice(0, 6).map((a) => ({
          boldPrefix: `[${a.completed ? "Done" : "Open"}] ${a.owner}:`,
          text: a.text,
        })),
      });
    }

    return makeReply(
      sections.length > 0
        ? `From your live Meetings & Notetaker data (${ctx.transcript.length} transcript lines, ${ctx.discussionNotes.length} notes, ${openActions.length} open actions):`
        : "Your Meetings & Notetaker tab is currently empty. Start recording or add discussion notes and action items there to summarize them here.",
      [
        {
          id: generateId("src"),
          title: "Live Notetaker",
          color: "emerald",
          targetView: "meetings",
        },
      ],
      sections.length > 0
        ? sections
        : [
            {
              heading: "No Meeting Data Yet",
              icon: "sparkles",
              bullets: [
                {
                  boldPrefix: "How to capture:",
                  text: "Open Meetings to record speech live with your microphone or log manual notes.",
                },
              ],
            },
          ]
    );
  }

  // 6. Library / Database / Docs / Wiki
  if (/\b(library|database|wiki|doc|docs|resource|resources|archive)\b/.test(q)) {
    const archivedCount = ctx.libraryItems.filter((i) => i.archived).length;
    return makeReply(
      activeLib.length > 0
        ? `Your Library currently has ${activeLib.length} active record${activeLib.length === 1 ? "" : "s"} (${blockedLib.length} blocked, ${archivedCount} archived):`
        : `Your Library database is empty (${archivedCount} archived). Add records with + New inside the Library tab.`,
      [
        {
          id: generateId("src"),
          title: "Library",
          color: "blue",
          targetView: "library",
        },
      ],
      activeLib.length > 0
        ? [
            {
              heading: "Library Records",
              icon: "check",
              bullets: activeLib.slice(0, 8).map((i) => ({
                boldPrefix: `[${i.status} • ${i.priority}] ${i.name}:`,
                text: `Owner: ${i.ownerName} • Tags: ${i.tags.join(", ")}${i.dueDate ? ` • Due ${i.dueDate}` : ""}`,
              })),
            },
          ]
        : [
            {
              heading: "Pages Available",
              icon: "sparkles",
              bullets: ctx.pages.slice(0, 5).map((p) => ({
                boldPrefix: p.title,
                text: `${p.section} page • ${p.updatedAt}`,
              })),
            },
          ]
    );
  }

  // 7. Team / Workload / Member status
  if (
    /\b(team|member|members|workload|performance|who)\b/.test(q) ||
    ctx.teamMembers.some((m) => q.includes(m.name.split(" ")[0].toLowerCase()))
  ) {
    const assignable = ctx.teamMembers.filter((m) => m.role !== "Admin");
    const bullets = assignable.map((m) => {
      const mTasks = ctx.platformTasks.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (a) => a.name.toLowerCase() === m.name.toLowerCase()
        )
      );
      const mOpen = mTasks.filter((t) => t.status !== "Done").length;
      const mDone = mTasks.filter((t) => t.status === "Done").length;
      const mAlert = mTasks.filter(
        (t) => t.status === "Doubt" || t.status === "Stuck"
      ).length;
      return {
        boldPrefix: `${m.name} (${m.role}):`,
        text: `${mOpen} open, ${mAlert} Doubt/Stuck, ${mDone} done (${mTasks.length} total).`,
      };
    });

    return makeReply(
      `Here is the live team workload breakdown across ${assignable.length} team member${assignable.length === 1 ? "" : "s"}:`,
      [
        {
          id: generateId("src"),
          title: ctx.userRole === "admin" ? "Admin & Ops" : "Home",
          color: "blue",
          targetView: "home",
        },
        {
          id: generateId("src"),
          title: "Tasks & Projects",
          color: "emerald",
          targetView: "tasks",
        },
      ],
      [
        {
          heading: "Member Workload",
          icon: "sparkles",
          bullets:
            bullets.length > 0
              ? bullets
              : [{ text: "No non-Admin members found in the workspace." }],
        },
      ]
    );
  }

  // 8. Tasks summary
  if (/\b(task|tasks|todo|to-do|priority|assign|assigned|summarize|summary|status|overview)\b/.test(q)) {
    const bullets = openTasks.slice(0, 8).map((t) => {
      const doneSubs = (t.subtasks ?? []).filter((s) => s.completed).length;
      const totalSubs = (t.subtasks ?? []).length;
      return {
        boldPrefix: `[${t.status} • ${t.priority}] ${t.title}:`,
        text: `Due ${formatShortDate(t.dueDate)} • ${getTaskMembersLabel(t)}${
          totalSubs > 0 ? ` • Subtasks ${doneSubs}/${totalSubs}` : ""
        }`,
      };
    });
    const personalBullets = openPersonal.slice(0, 4).map((h) => ({
      boldPrefix: `[Personal • ${h.priority}]`,
      text: h.title,
    }));

    const sections: ChatSection[] = [
      {
        heading: `Open Team Tasks (${openTasks.length})`,
        icon: blockedTasks.length > 0 ? "alert" : "check",
        bullets:
          bullets.length > 0
            ? bullets
            : [
                {
                  boldPrefix: "Status:",
                  text:
                    doneTasks.length > 0
                      ? `All ${doneTasks.length} assigned task(s) are Done!`
                      : "No team tasks assigned yet.",
                },
              ],
      },
    ];
    if (personalBullets.length > 0) {
      sections.push({
        heading: `Personal Tasks (${openPersonal.length} open)`,
        icon: "sparkles",
        bullets: personalBullets,
      });
    }

    return makeReply(
      `Live workspace summary: ${openTasks.length} open task(s), ${blockedTasks.length} Doubt/Stuck, ${overdueTasks.length} overdue, and ${doneTasks.length} completed (plus ${openPersonal.length} open personal task(s)).`,
      [
        {
          id: generateId("src"),
          title: "Tasks & Projects",
          color: "blue",
          targetView: "tasks",
        },
        {
          id: generateId("src"),
          title: "Home",
          color: "emerald",
          targetView: "home",
        },
      ],
      sections
    );
  }

  // 9. Keyword search across live data
  const tokens = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !["the", "and", "for", "with", "what", "are", "how", "show", "tell", "list", "about", "this", "that", "from", "have", "can", "you"].includes(w));

  const hits: { boldPrefix: string; text: string }[] = [];
  const sources: ChatSourcePill[] = [];

  for (const t of visibleTasks) {
    const hay = `${t.title} ${t.description ?? ""} ${t.status} ${getTaskMembersLabel(t)}`.toLowerCase();
    if (tokens.some((tok) => hay.includes(tok))) {
      hits.push({
        boldPrefix: `[Task • ${t.status}] ${t.title}:`,
        text: `Due ${formatShortDate(t.dueDate)} • ${getTaskMembersLabel(t)}`,
      });
      if (!sources.some((s) => s.targetView === "tasks")) {
        sources.push({ id: generateId("src"), title: "Tasks & Projects", color: "blue", targetView: "tasks" });
      }
    }
  }
  for (const i of activeLib) {
    const hay = `${i.name} ${i.tags.join(" ")} ${i.notes ?? ""} ${i.ownerName}`.toLowerCase();
    if (tokens.some((tok) => hay.includes(tok))) {
      hits.push({
        boldPrefix: `[Library • ${i.status}] ${i.name}:`,
        text: `Owner: ${i.ownerName} • Tags: ${i.tags.join(", ")}`,
      });
      if (!sources.some((s) => s.targetView === "library")) {
        sources.push({ id: generateId("src"), title: "Library", color: "emerald", targetView: "library" });
      }
    }
  }
  for (const t of visibleTasks) {
    for (const m of t.messages) {
      if (m.kind === "system") continue;
      if (tokens.some((tok) => m.text.toLowerCase().includes(tok) || m.author.toLowerCase().includes(tok))) {
        hits.push({
          boldPrefix: `[Chat • ${t.title}] ${m.author}:`,
          text: m.text.slice(0, 120),
        });
        if (!sources.some((s) => s.targetView === "group-chats")) {
          sources.push({ id: generateId("src"), title: "Group Chats", color: "purple", targetView: "group-chats" });
        }
        break;
      }
    }
  }
  for (const tr of ctx.transcript) {
    if (tokens.some((tok) => tr.text.toLowerCase().includes(tok))) {
      hits.push({
        boldPrefix: `[Transcript ${tr.timestamp}] ${tr.speaker}:`,
        text: tr.text.slice(0, 120),
      });
      if (!sources.some((s) => s.targetView === "meetings")) {
        sources.push({ id: generateId("src"), title: "Live Notetaker", color: "amber", targetView: "meetings" });
      }
    }
  }

  if (hits.length > 0) {
    return makeReply(
      `I found ${hits.length} live match${hits.length === 1 ? "" : "es"} across ${ctx.sourceFilter} for "${cleanPrompt}":`,
      sources,
      [
        {
          heading: "Matching Workspace Records",
          icon: "sparkles",
          bullets: hits.slice(0, 8),
        },
      ]
    );
  }

  return makeReply(
    `No direct matches found for "${cleanPrompt}". Here's your live workspace overview right now:`,
    [
      { id: generateId("src"), title: "Home", color: "blue", targetView: "home" },
      { id: generateId("src"), title: "Library", color: "emerald", targetView: "library" },
      { id: generateId("src"), title: "Tasks & Projects", color: "amber", targetView: "tasks" },
    ],
    [
      {
        heading: "Current Counts",
        icon: "sparkles",
        bullets: [
          {
            boldPrefix: "Tasks:",
            text: `${openTasks.length} open, ${blockedTasks.length} Doubt/Stuck, ${overdueTasks.length} overdue, ${doneTasks.length} completed.`,
          },
          {
            boldPrefix: "Library & Calendar:",
            text: `${activeLib.length} active Library record(s), ${ctx.calendarEvents.length} scheduled event(s).`,
          },
          {
            boldPrefix: "Meetings:",
            text: `${ctx.transcript.length} transcript line(s), ${ctx.discussionNotes.length} note(s), ${openActions.length} open action(s).`,
          },
          {
            boldPrefix: "Try asking:",
            text: `"Summarize my tasks", "Who is Doubt or Stuck?", "What's due soon?", or "Summarize latest chats".`,
          },
        ],
      },
    ]
  );
}
