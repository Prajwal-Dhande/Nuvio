export type WorkspaceTheme = "dark" | "light";

export type WorkspaceView =
  | "home"
  | "editor"
  | "chat"
  | "library"
  | "calendar"
  | "shared"
  | "meetings"
  | "habits"
  | "analytics"
  | "goals"
  | "timer"
  | "tasks"
  | "group-chats"
  | "admin";

export type UserPlan = "free" | "premium";
export type UserRole = "admin" | "member";

export type PriorityLevel = "High" | "Medium" | "Low";

export type LibraryStatus =
  | "Design"
  | "In Progress"
  | "In Review"
  | "Done"
  | "Blocked";

export type LibraryViewTab =
  | "all"
  | "table"
  | "board"
  | "templates"
  | "archive";

export type CalendarViewMode = "day" | "5day" | "week" | "month";

export type BlockType =
  | "text"
  | "heading1"
  | "todo"
  | "callout"
  | "table"
  | "code";

export interface EditorBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  codeBadge?: string;
  calloutIcon?: "lightbulb" | "pin";
  tableRows?: string[][];
  language?: string;
}

export interface WorkspacePage {
  id: string;
  title: string;
  icon: string;
  section: "private" | "shared";
  cover?: string;
  updatedAt: string;
  favorite: boolean;
  teamColor?: string;
  subtitle?: string;
  blocks: EditorBlock[];
}

export interface RecentlyVisitedCard {
  id: string;
  title: string;
  updatedLabel: string;
  accent: "blue" | "amber" | "emerald" | "purple";
  icon: "doc" | "wiki" | "users" | "target";
  targetView: WorkspaceView;
  targetPageId?: string;
}

export interface HomeTask {
  id: string;
  title: string;
  completed: boolean;
  priority: PriorityLevel;
  dueLabel: "Today" | "Tomorrow" | "Upcoming";
  dueBucket: "today" | "upcoming";
}

export interface CalendarEvent {
  id: string;
  title: string;
  date?: string; // Real ISO date "YYYY-MM-DD"
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dateLabel: string; // e.g. "Saturday, January 2, 2027"
  startHour: number; // decimal e.g. 10, 11.5, 14, 16.5
  durationHours: number; // decimal e.g. 1, 1.5, 1, 0.75
  timeRange: string; // e.g. "10:00 AM – 11:30 AM"
  location: string;
  color: "emerald" | "purple" | "blue" | "amber" | "slate";
  tag: string;
  attendees: { name: string; role: string; initials: string; color: string }[];
  extraAttendees: number;
  agenda: string[];
  linkedDocs: { title: string; icon: "doc" | "board"; targetView: WorkspaceView; targetPageId?: string }[];
  meetingUrl: string;
  homeSummaryBar?: boolean;
}

export interface ChatSourcePill {
  id: string;
  title: string;
  color: "blue" | "emerald" | "amber" | "purple";
  targetView: WorkspaceView;
  targetPageId?: string;
}

export interface ChatSection {
  heading: string;
  icon: "alert" | "check" | "sparkles";
  bullets: { boldPrefix?: string; text: string }[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSourcePill[];
  extraSourceCount?: number;
  sections?: ChatSection[];
  codeBlock?: {
    filename: string;
    language: string;
    code: string;
  };
  reaction?: "up" | "down" | null;
  createdAt: string;
}

export interface LibraryItem {
  id: string;
  name: string;
  icon: string;
  status: LibraryStatus;
  priority: PriorityLevel;
  ownerInitials: string;
  ownerName: string;
  ownerColor: string;
  dueDate: string; // e.g. "Jan 12, 2027"
  shortDue: string; // e.g. "Jan 12"
  isoDueDate?: string; // e.g. "2027-01-12"
  tags: string[];
  notes?: string;
  link?: string;
  archived?: boolean;
}

export interface LibraryTemplate {
  id: string;
  title: string;
  icon: string;
  category: string;
  description: string;
  blocks: EditorBlock[];
}

export interface SharedMilestone {
  id: string;
  text: string;
  completed: boolean;
  highlighted?: boolean;
}

export interface CrossFunctionalItem {
  id: string;
  task: string;
  team: "Engineering" | "Design" | "Marketing" | "Product";
  status: "In Progress" | "Completed" | "In Review" | "Planned";
  priority: PriorityLevel;
  timelineLabel: string;
  startWeek: number;
  spanWeeks: number;
}

export interface CommentReaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface ThreadComment {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  timeAgo: string;
  text: string;
  reactions: CommentReaction[];
}

export interface ShareMember {
  id: string;
  name: string;
  email: string;
  initials: string;
  color: string;
  role: "Full access" | "Can edit" | "Can view";
  isGroup?: boolean;
}

export interface MeetingActionItem {
  id: string;
  text: string;
  completed: boolean;
  owner: string;
  team: "Engineering" | "Design" | "Product" | "Marketing" | "QA";
}

export interface TranscriptEntry {
  id: string;
  timestamp: string;
  speaker: string;
  role: string;
  badgeColor: "blue" | "emerald" | "amber" | "purple" | "coral";
  text: string;
}

export interface NotetakerStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
}

export interface HabitItem {
  id: string;
  title: string;
  category: "Health" | "Deep Work" | "Learning" | "Personal";
  frequency: "Daily" | "Weekdays";
  xpReward: number;
  goalId?: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  time: string;
  enabled: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  accent: "blue" | "emerald" | "amber" | "purple";
}

export interface FocusSession {
  id: string;
  label: string;
  minutes: number;
  completedAt: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  color: string;
  description: string;
}

export interface TaskSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadedAt: string;
  url?: string;
  storagePath?: string;
}

export interface TaskChatMessage {
  id: string;
  author: string;
  initials: string;
  color: string;
  time: string;
  kind: "text" | "voice" | "system";
  text: string;
  duration?: string;
  audioUrl?: string;
  flagged?: boolean;
  reviewed?: boolean;
  isAdminPost?: boolean;
}

export interface AuthSession {
  role: UserRole;
  user: TeamMember;
  email: string;
}

export type TaskStatus =
  | "To Do"
  | "In Progress"
  | "Doubt"
  | "Stuck"
  | "In Review"
  | "Done";
export type RecurringCadence = "None" | "Daily" | "Weekly" | "Monthly";

export interface TeamMember {
  name: string;
  initials: string;
  color: string;
  role: string;
}

export interface PlatformTask {
  id: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: PriorityLevel;
  assignee: TeamMember; // primary owner (first assignee)
  assignees: TeamMember[]; // all assigned members (1..5+ share group chat!)
  dueDate: string; // YYYY-MM-DD
  recurring: RecurringCadence;
  subtasks: TaskSubtask[];
  attachments: TaskAttachment[];
  messages: TaskChatMessage[];
  aiSummary?: string;
}

export interface WhatsAppRules {
  phone: string;
  onAssigned: boolean;
  onDueSoon: boolean;
  onStatusDone: boolean;
}

export interface WhatsAppLog {
  id: string;
  recipient: string;
  message: string;
  trigger: string;
  sentAt: string;
}

export interface WorkflowRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetView?: WorkspaceView;
  targetTaskId?: string;
}
