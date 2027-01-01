import { ChatMessage, HomeTask, LibraryItem, MeetingActionItem, TranscriptEntry } from "@/store/types";
import { generateId } from "@/lib/utils";

interface ContextSnapshot {
  tasks: HomeTask[];
  libraryItems: LibraryItem[];
  meetingActions: MeetingActionItem[];
  transcript: TranscriptEntry[];
  sourceFilter: "All sources" | "Docs" | "Meetings" | "Tasks";
}

export function buildWorkspaceAIReply(
  prompt: string,
  ctx: ContextSnapshot
): ChatMessage {
  const q = prompt.toLowerCase();
  const openTasks = ctx.tasks.filter((t) => !t.completed);
  const blockedItems = ctx.libraryItems.filter((i) => !i.archived && i.status === "Blocked");
  const openActions = ctx.meetingActions.filter((a) => !a.completed);

  if (q.includes("task") || q.includes("todo") || q.includes("priority")) {
    return {
      id: generateId("msg"),
      role: "assistant",
      content: `You currently have ${openTasks.length} open task${openTasks.length === 1 ? "" : "s"} in your workspace (${ctx.tasks.filter((t) => t.completed).length} completed). Here's what needs attention first:`,
      sources: [
        { id: "src-t1", title: "My Tasks", color: "blue", targetView: "home" },
        { id: "src-t2", title: "Product Roadmap Q1", color: "amber", targetView: "editor", targetPageId: "page-roadmap" },
      ],
      sections: [
        {
          heading: "Open Priorities",
          icon: "check",
          bullets: openTasks.slice(0, 4).map((t) => ({
            boldPrefix: `[${t.priority} • ${t.dueLabel}]`,
            text: t.title,
          })),
        },
      ],
      reaction: null,
      createdAt: "Just now",
    };
  }

  if (q.includes("transcript") || q.includes("meeting") || q.includes("sync") || q.includes("notetaker")) {
    return {
      id: generateId("msg"),
      role: "assistant",
      content: `From the Weekly Product Sync transcript (${ctx.transcript.length} entries) and action list, here are the key updates:`,
      sources: [
        { id: "src-m1", title: "Weekly Product Sync", color: "blue", targetView: "meetings" },
        { id: "src-m2", title: "Live Transcript", color: "emerald", targetView: "meetings" },
      ],
      sections: [
        {
          heading: "Transcript Highlights",
          icon: "sparkles",
          bullets: ctx.transcript.slice(0, 3).map((e) => ({
            boldPrefix: `${e.timestamp} ${e.speaker}:`,
            text: e.text,
          })),
        },
        {
          heading: "Remaining Action Items",
          icon: "check",
          bullets: (openActions.length ? openActions : ctx.meetingActions.slice(0, 2)).map((a) => ({
            boldPrefix: `${a.owner} (${a.team}):`,
            text: a.text,
          })),
        },
      ],
      reaction: null,
      createdAt: "Just now",
    };
  }

  return {
    id: generateId("msg"),
    role: "assistant",
    content: `Here's a quick synthesis across ${ctx.sourceFilter} matching "${prompt.trim()}":`,
    sources: [
      { id: "src-g1", title: "Library Database", color: "blue", targetView: "library" },
      { id: "src-g2", title: "Q4 Product Launch", color: "purple", targetView: "shared" },
      { id: "src-g3", title: "Weekly Product Sync", color: "emerald", targetView: "meetings" },
    ],
    sections: [
      {
        heading: "Key Workspace Signals",
        icon: "alert",
        bullets: [
          {
            boldPrefix: "Blocked items:",
            text: blockedItems.length
              ? blockedItems.map((i) => `${i.name} (${i.ownerName})`).join(", ")
              : "No database records are currently marked Blocked.",
          },
          {
            boldPrefix: "Active tasks:",
            text: `${openTasks.length} open task(s) on Home, with ${openTasks.filter((t) => t.priority === "High").length} high-priority item(s).`,
          },
          {
            boldPrefix: "Meeting follow-ups:",
            text: `${openActions.length} of ${ctx.meetingActions.length} action item(s) remaining from Weekly Product Sync.`,
          },
        ],
      },
    ],
    reaction: null,
    createdAt: "Just now",
  };
}
