import {
  AppNotification,
  CalendarEvent,
  ChatMessage,
  CrossFunctionalItem,
  FocusSession,
  GoalItem,
  HabitItem,
  HomeTask,
  LibraryItem,
  LibraryTemplate,
  MeetingActionItem,
  NotetakerStep,
  PlatformTask,
  ProjectItem,
  RecentlyVisitedCard,
  ReminderItem,
  ShareMember,
  SharedMilestone,
  TeamMember,
  ThreadComment,
  TranscriptEntry,
  WhatsAppLog,
  WhatsAppRules,
  WorkflowRule,
  WorkspacePage,
} from "./types";

export const INITIAL_NOTETAKER_STEPS: NotetakerStep[] = [
  { id: "nt-1", label: "Get the desktop app", completed: false },
  { id: "nt-2", label: "Allow Nuvio to transcribe", completed: false },
  { id: "nt-3", label: "Connect your calendar", completed: false },
  { id: "nt-4", label: "Organize your meetings", completed: false },
];

export const INITIAL_RECENTLY_VISITED: RecentlyVisitedCard[] = [
  {
    id: "rv-1",
    title: "Q4 Product Dashboard",
    updatedLabel: "Updated 2h ago",
    accent: "blue",
    icon: "doc",
    targetView: "library",
  },
  {
    id: "rv-2",
    title: "Engineering Wiki",
    updatedLabel: "Updated 1d ago",
    accent: "amber",
    icon: "wiki",
    targetView: "editor",
    targetPageId: "page-welcome",
  },
  {
    id: "rv-3",
    title: "Weekly Standup Notes",
    updatedLabel: "Updated 4h ago",
    accent: "emerald",
    icon: "users",
    targetView: "meetings",
  },
  {
    id: "rv-4",
    title: "2026 Strategy & Goals",
    updatedLabel: "Updated Yesterday",
    accent: "purple",
    icon: "target",
    targetView: "editor",
    targetPageId: "page-roadmap",
  },
];

export const INITIAL_HOME_TASKS: HomeTask[] = [
  {
    id: "task-1",
    title: "Review Q4 dashboard specs",
    completed: false,
    priority: "High",
    dueLabel: "Today",
    dueBucket: "today",
  },
  {
    id: "task-2",
    title: "Refine Home Dashboard UI mockup",
    completed: false,
    priority: "Medium",
    dueLabel: "Today",
    dueBucket: "today",
  },
  {
    id: "task-3",
    title: "Update Notetaker onboarding checklist",
    completed: true,
    priority: "Low",
    dueLabel: "Today",
    dueBucket: "today",
  },
  {
    id: "task-4",
    title: "Prep for engineering sync",
    completed: false,
    priority: "Medium",
    dueLabel: "Tomorrow",
    dueBucket: "upcoming",
  },
  {
    id: "task-5",
    title: "Review Nuvio workspace roadmap",
    completed: false,
    priority: "Low",
    dueLabel: "Upcoming",
    dueBucket: "upcoming",
  },
];

export const INITIAL_PAGES: WorkspacePage[] = [
  {
    id: "page-welcome",
    title: "Welcome to Nuvio",
    icon: "👋",
    section: "private",
    updatedAt: "Edited 1d ago",
    favorite: false,
    blocks: [
      {
        id: "wb-1",
        type: "callout",
        calloutIcon: "lightbulb",
        content:
          "Welcome to your dark workspace. Use Ctrl+K to search anywhere, Ctrl+J to ask AI, or type / in any block editor to add structured content.",
      },
      {
        id: "wb-2",
        type: "heading1",
        content: "Getting Started",
      },
      {
        id: "wb-3",
        type: "todo",
        checked: true,
        content: "Review personal Home dashboard & task priorities",
      },
      {
        id: "wb-4",
        type: "todo",
        checked: false,
        content: "Connect your team calendar for live meeting notes",
        codeBadge: "cal-sync",
      },
      {
        id: "wb-5",
        type: "todo",
        checked: false,
        content: "Invite collaborators inside Q4 Product Launch",
      },
      {
        id: "wb-6",
        type: "text",
        content:
          "Tip: All changes—new pages, toggled checkboxes, comments, calendar events, and database statuses—are persisted locally in your browser.",
      },
    ],
  },
  {
    id: "page-roadmap",
    title: "Product Roadmap Q1",
    icon: "🚀",
    section: "private",
    cover: "/images/roadmap-cover.jpg",
    updatedAt: "Edited 2m ago",
    favorite: false,
    blocks: [
      {
        id: "rb-1",
        type: "callout",
        calloutIcon: "lightbulb",
        content:
          "This roadmap outlines our core Q1 engineering and design priorities. Use / to add milestones, assignees, or embed technical specs.",
      },
      {
        id: "rb-2",
        type: "todo",
        checked: true,
        content: "Finalize core UI architecture & block editor",
        codeBadge: "v2.4.0",
      },
      {
        id: "rb-3",
        type: "todo",
        checked: true,
        content: "Design Slash / command menu components",
        codeBadge: "ui-slash-menu",
      },
      {
        id: "rb-4",
        type: "todo",
        checked: false,
        content: "Implement real-time collaboration & CRDT syncing",
      },
      {
        id: "rb-5",
        type: "todo",
        checked: false,
        content: "Integrate Nuvio AI & assistant tools",
        codeBadge: "nuvio-ai",
      },
      {
        id: "rb-6",
        type: "text",
        content: "",
      },
    ],
  },
  {
    id: "page-todo",
    title: "To Do List",
    icon: "✅",
    section: "private",
    updatedAt: "Edited 45m ago",
    favorite: true,
    blocks: [
      {
        id: "td-1",
        type: "heading1",
        content: "Weekly Focus",
      },
      {
        id: "td-2",
        type: "todo",
        checked: true,
        content: "Audit dark mode contrast ratios across cards & tables",
      },
      {
        id: "td-3",
        type: "todo",
        checked: false,
        content: "Ship keyboard-accessible slash command popover",
      },
      {
        id: "td-4",
        type: "todo",
        checked: false,
        content: "Finalize Q4 launch messaging with Marketing",
      },
      {
        id: "td-5",
        type: "text",
        content: "Type / below to insert tables, callouts, or code snippets.",
      },
    ],
  },
  {
    id: "page-eng",
    title: "Engineering",
    icon: "square",
    section: "shared",
    teamColor: "#2563EB",
    updatedAt: "Edited 1h ago",
    favorite: false,
    subtitle: "Architecture RFCs, sprint backlogs, deployment runbooks, and latency metrics.",
    blocks: [
      {
        id: "en-1",
        type: "callout",
        calloutIcon: "pin",
        content:
          "Release train runs every Wednesday at 10:00 AM PT. Freeze staging PRs by Tuesday 5:00 PM.",
      },
      {
        id: "en-2",
        type: "heading1",
        content: "Active RFCs",
      },
      {
        id: "en-3",
        type: "todo",
        checked: true,
        content: "Auth gateway 504 timeout retry circuit breaker",
        codeBadge: "rfc-412",
      },
      {
        id: "en-4",
        type: "todo",
        checked: false,
        content: "Database index rollout on user activity audit logs",
        codeBadge: "db-migrate",
      },
    ],
  },
  {
    id: "page-design",
    title: "Design",
    icon: "square",
    section: "shared",
    teamColor: "#9333EA",
    updatedAt: "Edited 3h ago",
    favorite: false,
    subtitle: "Token specifications, component audits, figma links, and interaction critiques.",
    blocks: [
      {
        id: "ds-1",
        type: "callout",
        calloutIcon: "lightbulb",
        content:
          "Dark mode surfaces strictly follow #191919 canvas, #202020 sidebar, #242424 cards, and hairline 8% white borders.",
      },
      {
        id: "ds-2",
        type: "heading1",
        content: "Design System V2 Checklist",
      },
      {
        id: "ds-3",
        type: "todo",
        checked: true,
        content: "Normalize semantic status pills (Emerald, Cobalt, Amber, Coral)",
      },
      {
        id: "ds-4",
        type: "todo",
        checked: false,
        content: "Review mobile calendar sheet ergonomics",
      },
    ],
  },
  {
    id: "page-marketing",
    title: "Marketing",
    icon: "square",
    section: "shared",
    teamColor: "#16A34A",
    updatedAt: "Edited 5h ago",
    favorite: false,
    subtitle: "Campaign calendars, press kits, launch copy, and customer case studies.",
    blocks: [
      {
        id: "mk-1",
        type: "callout",
        calloutIcon: "lightbulb",
        content:
          "Landing page headline finalized: \"One workspace for your team and AI.\" Asset freeze is Friday.",
      },
      {
        id: "mk-2",
        type: "todo",
        checked: false,
        content: "Publish Q4 release changelog & customer spotlight post",
      },
      {
        id: "mk-3",
        type: "todo",
        checked: true,
        content: "Share press deck with product analysts",
      },
    ],
  },
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: "evt-home-1",
    title: "Weekly Team Sync",
    dayIndex: 0,
    dateLabel: "Thursday, December 31",
    startHour: 10,
    durationHours: 1,
    timeRange: "10:00 AM – 11:00 AM",
    location: "Room A / Zoom",
    color: "blue",
    tag: "Team Sync",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Sarah Chen", role: "Design Lead", initials: "SC", color: "#D97706" },
      { name: "Alex Rivera", role: "Product Manager", initials: "AR", color: "#059669" },
    ],
    extraAttendees: 4,
    agenda: [
      "Review sprint velocity and release blockers",
      "Check Q4 launch milestone readiness",
      "Assign next week's design critique topics",
    ],
    linkedDocs: [
      { title: "Q4 Product Dashboard Specs", icon: "doc", targetView: "library" },
      { title: "Weekly Product Sync Notes", icon: "board", targetView: "meetings" },
    ],
    meetingUrl: "meet.google.com/abc-team",
    homeSummaryBar: true,
  },
  {
    id: "evt-cal-1",
    title: "Sprint Planning",
    dayIndex: 0,
    dateLabel: "Monday, March 16",
    startHour: 9,
    durationHours: 1.5,
    timeRange: "9:00 AM – 10:30 AM",
    location: "Conf Room 3",
    color: "emerald",
    tag: "Engineering",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Alex Rivera", role: "Product Manager", initials: "AR", color: "#059669" },
      { name: "Elena Rostova", role: "Engineer", initials: "ER", color: "#6366F1" },
    ],
    extraAttendees: 5,
    agenda: [
      "Estimate carry-over tickets from Sprint 14",
      "Lock API gateway auth retry scope",
      "Confirm staging deploy timeline",
    ],
    linkedDocs: [
      { title: "Product Roadmap Q1", icon: "doc", targetView: "editor", targetPageId: "page-roadmap" },
      { title: "Engineering Database", icon: "board", targetView: "library" },
    ],
    meetingUrl: "meet.google.com/spr-plan",
  },
  {
    id: "evt-cal-2",
    title: "1:1 Sync",
    dayIndex: 1,
    dateLabel: "Tuesday, March 17",
    startHour: 11.5,
    durationHours: 0.75,
    timeRange: "11:30 AM – 12:15 PM",
    location: "Briefing",
    color: "purple",
    tag: "Design Critique",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Sarah Chen", role: "Design Lead", initials: "SC", color: "#D97706" },
    ],
    extraAttendees: 0,
    agenda: [
      "Review slash menu motion and keyboard ergonomics",
      "Align on dark mode border opacity tokens",
    ],
    linkedDocs: [
      { title: "Design System Specs", icon: "doc", targetView: "shared" },
    ],
    meetingUrl: "meet.google.com/one-sync",
  },
  {
    id: "evt-cal-3",
    title: "Design Review",
    dayIndex: 2,
    dateLabel: "Wednesday, March 18",
    startHour: 10,
    durationHours: 1.5,
    timeRange: "10:00 AM – 11:30 AM",
    location: "Room B / Zoom",
    color: "blue",
    tag: "Product Design",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Sarah Chen", role: "Design Lead", initials: "SC", color: "#D97706" },
      { name: "Alex Rivera", role: "Product Manager", initials: "AR", color: "#059669" },
      { name: "Elena Rostova", role: "Engineer", initials: "ER", color: "#0891B2" },
    ],
    extraAttendees: 3,
    agenda: [
      "Review Q4 Dashboard prototypes",
      "Feedback on Nuvio AI integration",
      "Review user testing insights",
      "Next steps & action items",
    ],
    linkedDocs: [
      { title: "Q4 Dashboard Specs", icon: "doc", targetView: "library" },
      { title: "Design Feedback Board", icon: "board", targetView: "shared" },
    ],
    meetingUrl: "meet.google.com/xyz-123",
  },
  {
    id: "evt-cal-4",
    title: "Client Demo",
    dayIndex: 3,
    dateLabel: "Thursday, March 19",
    startHour: 14,
    durationHours: 1,
    timeRange: "2:00 PM – 3:00 PM",
    location: "Online",
    color: "amber",
    tag: "External",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Liam Walker", role: "Marketing", initials: "LW", color: "#8B5CF6" },
    ],
    extraAttendees: 2,
    agenda: [
      "Walk through Notetaker live transcription beta",
      "Share Q4 security & compliance roadmap",
      "Collect enterprise pilot feedback",
    ],
    linkedDocs: [
      { title: "Weekly Product Sync", icon: "doc", targetView: "meetings" },
    ],
    meetingUrl: "meet.google.com/cli-demo",
  },
  {
    id: "evt-cal-5",
    title: "Weekly Wrap-up",
    dayIndex: 4,
    dateLabel: "Friday, March 20",
    startHour: 15.5,
    durationHours: 1,
    timeRange: "3:30 PM – 4:30 PM",
    location: "Main Lounge / Zoom",
    color: "slate",
    tag: "All Hands",
    attendees: [
      { name: "Prajwal Dhande", role: "Organizer", initials: "PD", color: "#2383E2" },
      { name: "Dan Kim", role: "Design", initials: "DK", color: "#EA580C" },
      { name: "Priya Sharma", role: "Engineering", initials: "PS", color: "#10B981" },
    ],
    extraAttendees: 9,
    agenda: [
      "Shipped wins across Engineering & Design",
      "Customer feedback highlights",
      "Priorities heading into next week",
    ],
    linkedDocs: [
      { title: "Q4 Product Launch", icon: "doc", targetView: "shared" },
    ],
    meetingUrl: "meet.google.com/wk-wrap",
  },
];

export const INITIAL_HOME_EVENTS = [
  {
    id: "evt-home-1",
    timeRange: "10:00 AM – 11:00 AM",
    title: "Weekly Team Sync",
    barColor: "bg-[#244E75]",
    showMeta: true,
  },
  {
    id: "evt-cal-2",
    timeRange: "11:30 AM – 12:30 PM",
    title: "Design Critique: Workspace UI",
    barColor: "bg-[#264E54]",
    showMeta: false,
  },
  {
    id: "evt-cal-3",
    timeRange: "2:00 PM – 3:00 PM",
    title: "Client Check-in: Q4 Review",
    barColor: "bg-[#2E4863]",
    showMeta: false,
  },
  {
    id: "evt-cal-1",
    timeRange: "4:30 PM – 5:15 PM",
    title: "Sprint Planning & Backlog",
    barColor: "bg-[#2F3B47]",
    showMeta: false,
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    content:
      "Can you summarize the top sprint blockers from our Q4 engineering sync and list the action items?",
    createdAt: "2m ago",
  },
  {
    id: "msg-2",
    role: "assistant",
    content:
      "Based on your workspace documents, here is a summary of the top sprint blockers and action items from the Q4 Engineering Sync:",
    sources: [
      {
        id: "src-1",
        title: "Q4 Engineering Sync Notes",
        color: "blue",
        targetView: "meetings",
      },
      {
        id: "src-2",
        title: "Sprint Backlog & Blockers",
        color: "emerald",
        targetView: "library",
      },
      {
        id: "src-3",
        title: "Q4 Product Roadmap",
        color: "amber",
        targetView: "editor",
        targetPageId: "page-roadmap",
      },
    ],
    extraSourceCount: 2,
    sections: [
      {
        heading: "Critical Blockers",
        icon: "alert",
        bullets: [
          {
            boldPrefix: "API Gateway Latency (Authentication):",
            text: "504 gateway timeouts on the auth service are delaying frontend staging integration (assigned to @Alex).",
          },
          {
            boldPrefix: "Database Schema Migration:",
            text: "Pending indexing review on user activity audit logs; schema update on hold.",
          },
          {
            boldPrefix: "Mobile Resource Constraints:",
            text: "Android release delayed by 4 days due to overlapping holiday leave on mobile team.",
          },
        ],
      },
      {
        heading: "Action Items",
        icon: "check",
        bullets: [
          {
            boldPrefix: "@Alex:",
            text: "Deploy dedicated test cluster for auth service by end of day.",
          },
          {
            boldPrefix: "@Sarah:",
            text: "Review indexing PR #412 and approve DB schema migration.",
          },
          {
            boldPrefix: "@Marcus:",
            text: "Schedule Mobile priority sync tomorrow morning to reallocate temporary resources.",
          },
        ],
      },
    ],
    codeBlock: {
      filename: "Python • auth_timeout_check.py",
      language: "python",
      code: `# Check authentication timeout events in staging logs
def find_auth_failures(logs):
    timeouts = [log for log in logs if log.get('status') == 504 and 'auth' in log.get('path', '')]
    print(f"Detected {len(timeouts)} auth timeout exceptions")
    for entry in timeouts[:3]:
        print(f"[{entry['timestamp']}] latency: {entry['duration_ms']}ms | err: {entry['error']}")
    return timeouts`,
    },
    reaction: null,
    createdAt: "2m ago",
  },
];

export const INITIAL_LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "lib-1",
    name: "Product Wiki & Guidelines",
    icon: "📚",
    status: "Done",
    priority: "High",
    ownerInitials: "PD",
    ownerName: "Prajwal Dhande",
    ownerColor: "#2383E2",
    dueDate: "Mar 15, 2026",
    shortDue: "Mar 15",
    tags: ["Wiki", "Docs"],
  },
  {
    id: "lib-2",
    name: "Sprint Roadmap Q1",
    icon: "🚀",
    status: "In Progress",
    priority: "High",
    ownerInitials: "AM",
    ownerName: "Alex Mercer",
    ownerColor: "#059669",
    dueDate: "Mar 25, 2026",
    shortDue: "Mar 25",
    tags: ["Engineering"],
  },
  {
    id: "lib-3",
    name: "Brand Design System",
    icon: "🎨",
    status: "Design",
    priority: "Medium",
    ownerInitials: "SK",
    ownerName: "Sarah Kim",
    ownerColor: "#9333EA",
    dueDate: "Apr 05, 2026",
    shortDue: "Apr 05",
    tags: ["Design"],
  },
  {
    id: "lib-4",
    name: "Engineering Tech Stack",
    icon: "⚙️",
    status: "In Review",
    priority: "High",
    ownerInitials: "TR",
    ownerName: "Tom Rivera",
    ownerColor: "#0891B2",
    dueDate: "Mar 30, 2026",
    shortDue: "Mar 30",
    tags: ["Tech"],
  },
  {
    id: "lib-5",
    name: "Launch Checklist v2.0",
    icon: "📋",
    status: "Blocked",
    priority: "High",
    ownerInitials: "JV",
    ownerName: "Julia Vance",
    ownerColor: "#D97706",
    dueDate: "Apr 12, 2026",
    shortDue: "Apr 12",
    tags: ["Operations"],
  },
  {
    id: "lib-6",
    name: "Meeting Notes Archive",
    icon: "📝",
    status: "Done",
    priority: "Medium",
    ownerInitials: "PD",
    ownerName: "Prajwal Dhande",
    ownerColor: "#2383E2",
    dueDate: "Mar 12, 2026",
    shortDue: "Mar 12",
    tags: ["Notes"],
  },
  {
    id: "lib-7",
    name: "Client Feedback Database",
    icon: "💬",
    status: "In Progress",
    priority: "Low",
    ownerInitials: "SK",
    ownerName: "Sarah Kim",
    ownerColor: "#9333EA",
    dueDate: "Apr 18, 2026",
    shortDue: "Apr 18",
    tags: ["Research"],
  },
  {
    id: "lib-8",
    name: "Feature Brainstorming",
    icon: "💡",
    status: "Design",
    priority: "Medium",
    ownerInitials: "AM",
    ownerName: "Alex Mercer",
    ownerColor: "#059669",
    dueDate: "Apr 20, 2026",
    shortDue: "Apr 20",
    tags: ["Product"],
  },
];

export const INITIAL_ARCHIVED_ITEMS: LibraryItem[] = [
  {
    id: "lib-arch-1",
    name: "Q3 Retrospective Notes",
    icon: "🗂️",
    status: "Done",
    priority: "Low",
    ownerInitials: "PD",
    ownerName: "Prajwal Dhande",
    ownerColor: "#2383E2",
    dueDate: "Dec 18, 2025",
    shortDue: "Dec 18",
    tags: ["Archive"],
    archived: true,
  },
  {
    id: "lib-arch-2",
    name: "Legacy Auth Spec v1",
    icon: "📄",
    status: "Done",
    priority: "Medium",
    ownerInitials: "TR",
    ownerName: "Tom Rivera",
    ownerColor: "#0891B2",
    dueDate: "Nov 04, 2025",
    shortDue: "Nov 04",
    tags: ["Specs"],
    archived: true,
  },
];

export const LIBRARY_TEMPLATES: LibraryTemplate[] = [
  {
    id: "tpl-prd",
    title: "Product Requirements Doc",
    icon: "📘",
    category: "Product",
    description: "Structured PRD with problem statement, goals, technical milestones, and launch checklist.",
    blocks: [
      { id: "tpl-prd-1", type: "callout", calloutIcon: "lightbulb", content: "Summarize the user problem, target release window, and key success metrics." },
      { id: "tpl-prd-2", type: "heading1", content: "Milestones & Scope" },
      { id: "tpl-prd-3", type: "todo", checked: false, content: "Finalize technical design review", codeBadge: "rfc-draft" },
      { id: "tpl-prd-4", type: "todo", checked: false, content: "Complete QA sign-off in staging" },
    ],
  },
  {
    id: "tpl-rfc",
    title: "Engineering RFC",
    icon: "🛠️",
    category: "Engineering",
    description: "Architecture proposal covering system context, tradeoffs, rollout plan, and code snippets.",
    blocks: [
      { id: "tpl-rfc-1", type: "callout", calloutIcon: "pin", content: "Status: Draft — Request feedback from backend & infra leads by Friday." },
      { id: "tpl-rfc-2", type: "heading1", content: "Proposed Architecture" },
      { id: "tpl-rfc-3", type: "code", language: "typescript", content: "// Add interface or pseudocode here\nexport interface SyncPayload {\n  docId: string;\n  version: number;\n}" },
    ],
  },
  {
    id: "tpl-sync",
    title: "Weekly Team Sync",
    icon: "🗓️",
    category: "Meetings",
    description: "Agenda, discussion bullets, owners, and action item checklist ready for Notetaker.",
    blocks: [
      { id: "tpl-sync-1", type: "heading1", content: "Agenda" },
      { id: "tpl-sync-2", type: "todo", checked: false, content: "Highlight wins from last sprint" },
      { id: "tpl-sync-3", type: "todo", checked: false, content: "Unblock critical launch dependencies" },
    ],
  },
  {
    id: "tpl-brief",
    title: "Design Critique Brief",
    icon: "🎨",
    category: "Design",
    description: "Capture goals, user flows, edge cases, and stakeholder feedback in one clean canvas.",
    blocks: [
      { id: "tpl-br-1", type: "callout", calloutIcon: "lightbulb", content: "Share prototype links 24h before the critique session." },
      { id: "tpl-br-2", type: "heading1", content: "Feedback Areas" },
      { id: "tpl-br-3", type: "todo", checked: false, content: "Verify contrast ratios and hairline borders" },
    ],
  },
];

export const INITIAL_SHARED_MILESTONES: SharedMilestone[] = [
  {
    id: "sm-1",
    text: "Finalize UI/UX specifications for core user workflows",
    completed: true,
  },
  {
    id: "sm-2",
    text: "Complete API integration & beta testing schedule for Q4 release",
    completed: false,
    highlighted: true,
  },
  {
    id: "sm-3",
    text: "Marketing collateral, press kit, and social assets",
    completed: false,
  },
  {
    id: "sm-4",
    text: "Final security audit & compliance sign-off",
    completed: false,
  },
];

export const INITIAL_CROSS_FUNCTIONAL: CrossFunctionalItem[] = [
  {
    id: "cf-1",
    task: "User Authentication Beta",
    team: "Engineering",
    status: "In Progress",
    priority: "High",
    timelineLabel: "Week 1 – 3",
    startWeek: 0,
    spanWeeks: 3,
  },
  {
    id: "cf-2",
    task: "Design System V2 Handover",
    team: "Design",
    status: "Completed",
    priority: "High",
    timelineLabel: "Week 1 – 2",
    startWeek: 0,
    spanWeeks: 2,
  },
  {
    id: "cf-3",
    task: "Launch Microsite & Press Kit",
    team: "Marketing",
    status: "In Review",
    priority: "Medium",
    timelineLabel: "Week 2 – 4",
    startWeek: 1,
    spanWeeks: 3,
  },
  {
    id: "cf-4",
    task: "Enterprise Pilot Onboarding",
    team: "Product",
    status: "Planned",
    priority: "Medium",
    timelineLabel: "Week 3 – 4",
    startWeek: 2,
    spanWeeks: 2,
  },
];

export const INITIAL_THREAD_COMMENTS: ThreadComment[] = [
  {
    id: "cmt-1",
    author: "Sarah Chen",
    initials: "SC",
    avatarColor: "#D97706",
    timeAgo: "12m ago",
    text: "Can we move the load testing forward to run in parallel with API integration? Saves us 2 days.",
    reactions: [
      { emoji: "👍", count: 3, reacted: true },
      { emoji: "❤️", count: 1, reacted: false },
    ],
  },
  {
    id: "cmt-2",
    author: "Alex Rivera",
    initials: "AR",
    avatarColor: "#059669",
    timeAgo: "4m ago",
    text: "Agreed, updating the timeline now.",
    reactions: [],
  },
];

export const INITIAL_SHARE_MEMBERS: ShareMember[] = [
  {
    id: "mem-1",
    name: "Prajwal Dhande (You)",
    email: "prajwal@acme.dev",
    initials: "PD",
    color: "#2383E2",
    role: "Full access",
  },
  {
    id: "mem-2",
    name: "Sarah Chen",
    email: "sarah@acme.dev",
    initials: "SC",
    color: "#D97706",
    role: "Can edit",
  },
  {
    id: "mem-3",
    name: "David Kim",
    email: "david@acme.dev",
    initials: "DK",
    color: "#6366F1",
    role: "Can view",
  },
  {
    id: "mem-4",
    name: "Alex Rivera",
    email: "alex@acme.dev",
    initials: "AR",
    color: "#059669",
    role: "Can edit",
  },
  {
    id: "mem-5",
    name: "Engineering Team (Group)",
    email: "eng@acme.dev",
    initials: "ET",
    color: "#4B5563",
    role: "Can edit",
    isGroup: true,
  },
];

export const INITIAL_MEETING_ACTIONS: MeetingActionItem[] = [
  {
    id: "ma-1",
    text: "Finalize Notetaker audio transcription pipeline specs",
    completed: true,
    owner: "Priya S.",
    team: "Engineering",
  },
  {
    id: "ma-2",
    text: "Approve mobile meeting interface prototypes",
    completed: true,
    owner: "Dan K.",
    team: "Design",
  },
  {
    id: "ma-3",
    text: "Review Q4 compliance & privacy guidelines",
    completed: true,
    owner: "Alex M.",
    team: "Product",
  },
  {
    id: "ma-4",
    text: "Schedule follow-up with enterprise beta testers",
    completed: false,
    owner: "Liam W.",
    team: "Marketing",
  },
  {
    id: "ma-5",
    text: "Run staging regression test on voice separation",
    completed: false,
    owner: "Sarah T.",
    team: "QA",
  },
];

export const INITIAL_DISCUSSION_NOTES: string[] = [
  "Alex reviewed sprint goals and timeline for the Meetings Hub release.",
  "Priya confirmed WebRTC audio stream separation is stable with <1% packet loss.",
  "Dan presented initial feedback from early internal user testing.",
  "Sarah requested final staging build by tomorrow morning to kick off regression runs.",
];

export const INITIAL_TRANSCRIPT: TranscriptEntry[] = [
  {
    id: "tr-1",
    timestamp: "00:12:34",
    speaker: "Alex M.",
    role: "Product",
    badgeColor: "blue",
    text: "Thanks everyone for hopping on. Let's kick off with the Notetaker beta update. Priya, how are we looking on the transcription pipeline?",
  },
  {
    id: "tr-2",
    timestamp: "00:13:05",
    speaker: "Priya S.",
    role: "Engineering",
    badgeColor: "emerald",
    text: "The pipeline is fully integrated and tested for multi-speaker separation. We're getting sub-second latency on voice-to-text. Audio chunks are processing smoothly.",
  },
  {
    id: "tr-3",
    timestamp: "00:14:12",
    speaker: "Dan K.",
    role: "Design",
    badgeColor: "amber",
    text: "From the UX side, the meeting hub UI is ready for review. I've added split-pane transcription alongside action items so notes stay in sync.",
  },
  {
    id: "tr-4",
    timestamp: "00:14:48",
    speaker: "Sarah T.",
    role: "QA",
    badgeColor: "coral",
    text: "Testing looks solid on desktop. I'll need a final staging build by tomorrow to run the mobile integration tests.",
  },
  {
    id: "tr-5",
    timestamp: "00:15:20",
    speaker: "Alex M.",
    role: "Product",
    badgeColor: "blue",
    text: "Great. Let's make sure the action items are assigned right after this call.",
  },
  {
    id: "tr-6",
    timestamp: "00:16:04",
    speaker: "Liam W.",
    role: "Marketing",
    badgeColor: "purple",
    text: "Once QA clears the mobile build, I'll schedule follow-up walkthroughs with our five enterprise beta cohorts.",
  },
];

export const INITIAL_GOALS: GoalItem[] = [
  {
    id: "goal-launch",
    title: "Ship Nuvio Q1 Release",
    description: "Stay consistent on deep work blocks, code reviews, and launch readiness tasks.",
    targetDate: "Mar 31, 2027",
    accent: "blue",
  },
  {
    id: "goal-health",
    title: "Build Daily Consistency",
    description: "Protect focus energy through morning planning, movement, and evening reading.",
    targetDate: "Ongoing",
    accent: "emerald",
  },
];

export const INITIAL_HABITS: HabitItem[] = [
  {
    id: "hab-1",
    title: "Morning planning (10 min)",
    category: "Deep Work",
    frequency: "Daily",
    xpReward: 15,
    goalId: "goal-launch",
  },
  {
    id: "hab-2",
    title: "Focused coding sprint (90 min)",
    category: "Deep Work",
    frequency: "Weekdays",
    xpReward: 25,
    goalId: "goal-launch",
  },
  {
    id: "hab-3",
    title: "30 min walk or workout",
    category: "Health",
    frequency: "Daily",
    xpReward: 20,
    goalId: "goal-health",
  },
  {
    id: "hab-4",
    title: "Read 15 pages before sleep",
    category: "Learning",
    frequency: "Daily",
    xpReward: 15,
    goalId: "goal-health",
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  { id: "rem-1", title: "Morning check-in", time: "08:00 AM", enabled: true },
  { id: "rem-2", title: "Evening shutdown review", time: "09:00 PM", enabled: false },
];

function buildDateKey(daysAgo: number): string {
  const d = new Date(2026, 11, 31); // Dec 31, 2026
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const INITIAL_HABIT_LOGS: Record<string, string[]> = {
  [buildDateKey(0)]: ["hab-1", "hab-3"],
  [buildDateKey(1)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(2)]: ["hab-1", "hab-2", "hab-4"],
  [buildDateKey(3)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(4)]: ["hab-1", "hab-3"],
  [buildDateKey(5)]: ["hab-1", "hab-2", "hab-3"],
  [buildDateKey(6)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(8)]: ["hab-1", "hab-2"],
  [buildDateKey(9)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(10)]: ["hab-1", "hab-3", "hab-4"],
  [buildDateKey(12)]: ["hab-1", "hab-2", "hab-3"],
  [buildDateKey(13)]: ["hab-1", "hab-3", "hab-4"],
  [buildDateKey(15)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(16)]: ["hab-1", "hab-2"],
  [buildDateKey(18)]: ["hab-1", "hab-2", "hab-3"],
  [buildDateKey(20)]: ["hab-1", "hab-3", "hab-4"],
  [buildDateKey(22)]: ["hab-1", "hab-2", "hab-3", "hab-4"],
  [buildDateKey(25)]: ["hab-1", "hab-3"],
  [buildDateKey(27)]: ["hab-1", "hab-2", "hab-4"],
};

export const INITIAL_FOCUS_SESSIONS: FocusSession[] = [
  {
    id: "fs-1",
    label: "Editor block drag & markdown polish",
    minutes: 25,
    completedAt: "Today • 11:20 AM",
  },
  {
    id: "fs-2",
    label: "Q4 API integration review",
    minutes: 25,
    completedAt: "Yesterday • 03:45 PM",
  },
];

export const DAILY_TIPS: string[] = [
  "Start with your easiest habit to build immediate momentum.",
  "Protect one uninterrupted 90-minute focus block before noon.",
  "Review your open High-priority tasks during evening shutdown.",
  "Tie every daily habit to a larger goal so progress feels tangible.",
];

export const TEAM_MEMBERS: TeamMember[] = [
  { name: "Prajwal D.", initials: "PD", color: "#2383E2", role: "Admin" },
  { name: "Sarah C.", initials: "SC", color: "#D97706", role: "Design Lead" },
  { name: "Rahul M.", initials: "RM", color: "#059669", role: "Backend Engineer" },
  { name: "Priya S.", initials: "PS", color: "#9333EA", role: "QA Lead" },
  { name: "Alex K.", initials: "AK", color: "#0891B2", role: "Mobile Dev" },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: "proj-core",
    name: "Nuvio Platform",
    color: "#2383E2",
    description: "Core workspace, editor, and real-time collaboration engine.",
  },
  {
    id: "proj-launch",
    name: "Q1 Product Launch",
    color: "#16A34A",
    description: "Marketing rollout, security audits, and enterprise demos.",
  },
  {
    id: "proj-mobile",
    name: "PWA & Mobile Beta",
    color: "#9333EA",
    description: "Offline sync, push alerts, and mobile UX refinements.",
  },
];

export const INITIAL_PLATFORM_TASKS: PlatformTask[] = [
  {
    id: "pt-1",
    title: "API Integration Beta",
    description: "Complete staging auth retry patch, load testing, and OpenAPI schema handover.",
    projectId: "proj-core",
    status: "In Progress",
    priority: "High",
    assignee: TEAM_MEMBERS[1],
    assignees: [TEAM_MEMBERS[1], TEAM_MEMBERS[2], TEAM_MEMBERS[3], TEAM_MEMBERS[0]],
    dueDate: "2027-01-03",
    recurring: "Weekly",
    subtasks: [
      { id: "st-1", title: "Patch 504 auth gateway retry", completed: true },
      { id: "st-2", title: "Run load test under 250ms p95", completed: false },
      { id: "st-3", title: "Publish updated OpenAPI schema", completed: false },
    ],
    attachments: [
      { id: "att-1", name: "openapi-auth-v2.yaml", size: "148 KB", type: "application/yaml", uploadedAt: "Today" },
      { id: "att-2", name: "staging-latency-report.pdf", size: "1.2 MB", type: "application/pdf", uploadedAt: "Yesterday" },
    ],
    messages: [
      {
        id: "tcm-1",
        author: "Sarah C.",
        initials: "SC",
        color: "#D97706",
        time: "10:12 AM",
        kind: "text",
        text: "Auth gateway 504 retry patch is deployed on staging, noticing brief spikes during peak load.",
        flagged: true,
      },
      {
        id: "tcm-2",
        author: "Rahul M.",
        initials: "RM",
        color: "#059669",
        time: "10:15 AM",
        kind: "text",
        text: "Awesome! Upload the OpenAPI spec and I will run regression checks right after lunch.",
      },
      {
        id: "tcm-3",
        author: "Prajwal D.",
        initials: "PD",
        color: "#2383E2",
        time: "10:18 AM",
        kind: "voice",
        text: "Let's notify the beta team on WhatsApp once load tests stay consistently under 250ms.",
        duration: "0:24",
      },
    ],
  },
  {
    id: "pt-2",
    title: "WhatsApp Webhook Automation",
    description: "Wire Meta Cloud API webhook template approval for task assignments and reminders.",
    projectId: "proj-launch",
    status: "To Do",
    priority: "High",
    assignee: TEAM_MEMBERS[1],
    assignees: [TEAM_MEMBERS[1], TEAM_MEMBERS[2], TEAM_MEMBERS[4]],
    dueDate: "2027-01-04",
    recurring: "None",
    subtasks: [
      { id: "st-4", title: "Verify WhatsApp template approval", completed: false },
      { id: "st-5", title: "Test status callback handler", completed: false },
    ],
    attachments: [],
    messages: [
      {
        id: "tcm-4",
        author: "Rahul M.",
        initials: "RM",
        color: "#059669",
        time: "09:40 AM",
        kind: "text",
        text: "Waiting on production webhook token sign-off from Admin before flipping live.",
        flagged: true,
      },
    ],
  },
  {
    id: "pt-3",
    title: "Design System Contrast Audit",
    description: "Audit dark and light semantic pills, mobile drawer spacing, and bottom nav contrast.",
    projectId: "proj-core",
    status: "Done",
    priority: "Medium",
    assignee: TEAM_MEMBERS[0],
    assignees: [TEAM_MEMBERS[0], TEAM_MEMBERS[1]],
    dueDate: "2027-01-02",
    recurring: "Monthly",
    subtasks: [
      { id: "st-6", title: "Fix Low priority pill in Light Mode", completed: true },
      { id: "st-7", title: "Check mobile bottom navigation targets", completed: true },
    ],
    attachments: [
      { id: "att-3", name: "contrast-checklist.md", size: "12 KB", type: "text/markdown", uploadedAt: "Yesterday" },
    ],
    messages: [
      {
        id: "tcm-5",
        author: "Prajwal D.",
        initials: "PD",
        color: "#2383E2",
        time: "Yesterday",
        kind: "text",
        text: "All light and dark mode contrast checks passed cleanly.",
      },
    ],
  },
  {
    id: "pt-4",
    title: "Weekly Sprint Retro Prep",
    description: "Compile analytics snapshot, unresolved blockers, and velocity charts for team sync.",
    projectId: "proj-launch",
    status: "In Review",
    priority: "Low",
    assignee: TEAM_MEMBERS[1],
    assignees: [TEAM_MEMBERS[1], TEAM_MEMBERS[0], TEAM_MEMBERS[3]],
    dueDate: "2027-01-06",
    recurring: "Weekly",
    subtasks: [
      { id: "st-8", title: "Export contribution heatmap snapshot", completed: true },
      { id: "st-9", title: "Draft discussion agenda", completed: false },
    ],
    attachments: [],
    messages: [],
  },
  {
    id: "pt-5",
    title: "Offline Queue & Conflict Sync",
    description: "Queue offline task edits and flush cleanly once browser reconnects.",
    projectId: "proj-mobile",
    status: "In Progress",
    priority: "High",
    assignee: TEAM_MEMBERS[1],
    assignees: [TEAM_MEMBERS[1], TEAM_MEMBERS[4], TEAM_MEMBERS[2]],
    dueDate: "2027-01-05",
    recurring: "None",
    subtasks: [
      { id: "st-10", title: "Test service worker fallback", completed: true },
      { id: "st-11", title: "Handle retry backoff queue", completed: false },
    ],
    attachments: [],
    messages: [],
  },
  {
    id: "pt-6",
    title: "Mobile Install Guide Page",
    description: "Write crisp help doc for installing Nuvio PWA on Android Chrome and iOS Safari.",
    projectId: "proj-mobile",
    status: "To Do",
    priority: "Low",
    assignee: TEAM_MEMBERS[2],
    assignees: [TEAM_MEMBERS[2], TEAM_MEMBERS[4]],
    dueDate: "2027-01-09",
    recurring: "None",
    subtasks: [{ id: "st-12", title: "Capture iOS & Android screenshots", completed: false }],
    attachments: [],
    messages: [],
  },
  {
    id: "pt-7",
    title: "Staging Regression Checklist",
    description: "Verify Kanban drag-and-drop, voice note playback, and admin audit console.",
    projectId: "proj-core",
    status: "To Do",
    priority: "Medium",
    assignee: TEAM_MEMBERS[3],
    assignees: [TEAM_MEMBERS[3], TEAM_MEMBERS[0], TEAM_MEMBERS[1], TEAM_MEMBERS[2], TEAM_MEMBERS[4]],
    dueDate: "2027-01-07",
    recurring: "Weekly",
    subtasks: [
      { id: "st-13", title: "Test task drawer attachments", completed: false },
      { id: "st-14", title: "Verify Free vs Premium gating", completed: false },
    ],
    attachments: [],
    messages: [
      {
        id: "tcm-6",
        author: "Priya S.",
        initials: "PS",
        color: "#9333EA",
        time: "11:05 AM",
        kind: "text",
        text: "Hey everyone! All 5 of us are on regression testing today — share blockers right in this chat.",
      },
      {
        id: "tcm-7",
        author: "Alex K.",
        initials: "AK",
        color: "#0891B2",
        time: "11:09 AM",
        kind: "text",
        text: "Android PWA drawer and bottom nav look smooth on Chrome 131!",
      },
    ],
  },
];

export const INITIAL_WHATSAPP_RULES: WhatsAppRules = {
  phone: "+91 98765 43210",
  onAssigned: true,
  onDueSoon: true,
  onStatusDone: false,
};

export const INITIAL_WHATSAPP_LOGS: WhatsAppLog[] = [
  {
    id: "wa-1",
    recipient: "Sarah C.",
    message: "Reminder: 'API Integration Beta' is due Jan 3. 2 subtasks remaining.",
    trigger: "24h Deadline",
    sentAt: "Today • 09:00 AM",
  },
  {
    id: "wa-2",
    recipient: "Rahul M.",
    message: "Assigned: 'Mobile Install Guide Page' in PWA & Mobile Beta.",
    trigger: "Task Assigned",
    sentAt: "Yesterday • 04:12 PM",
  },
];

export const INITIAL_WORKFLOWS: WorkflowRule[] = [
  {
    id: "wf-1",
    name: "Auto-notify on High Priority assignment",
    trigger: "Task assigned with Priority = High",
    action: "Send WhatsApp alert + In-app notification",
    enabled: true,
  },
  {
    id: "wf-2",
    name: "Escalate flagged chat threads to Admin",
    trigger: "Message flagged in task group chat",
    action: "Queue in Admin Review + Alert owner",
    enabled: true,
  },
  {
    id: "wf-3",
    name: "Auto-complete recurring sprint retro",
    trigger: "Status changes to Done (Weekly)",
    action: "Create next week's clone with blank subtasks",
    enabled: false,
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "ntf-1",
    title: "Flagged thread in API Integration Beta",
    body: "Sarah C. reported staging spikes during peak auth load.",
    time: "12m ago",
    read: false,
    targetView: "tasks",
    targetTaskId: "pt-1",
  },
  {
    id: "ntf-2",
    title: "Token approval requested",
    body: "Rahul M. asked for WhatsApp production webhook approval.",
    time: "41m ago",
    read: false,
    targetView: "admin",
  },
  {
    id: "ntf-3",
    title: "Focus session logged (+25 XP)",
    body: "Editor block drag & markdown polish completed.",
    time: "2h ago",
    read: true,
    targetView: "timer",
  },
];
