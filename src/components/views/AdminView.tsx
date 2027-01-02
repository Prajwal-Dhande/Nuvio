"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Download,
  Flag,
  Lock,
  MessageCircle,
  MessageSquare,
  Plus,
  Search,
  Shield,
  Sparkles,
  UserMinus,
  UserPlus,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { PriorityLevel, TaskStatus, TeamMember } from "@/store/types";

const TRACK_STATUSES: TaskStatus[] = [
  "To Do",
  "In Progress",
  "Doubt",
  "Stuck",
  "In Review",
  "Done",
];

const TRACK_BADGE: Record<TaskStatus, string> = {
  "To Do": "bg-[#2B2B2B] text-[#9B9A97]",
  "In Progress": "bg-[#1D2D3E] text-[#529CCA]",
  Doubt: "bg-[#2D243B] text-[#A78BFA]",
  Stuck: "bg-[#3D2222] text-[#E06C65]",
  "In Review": "bg-[#3B2E1E] text-[#D99B43]",
  Done: "bg-[#1C3829] text-[#4DAB78]",
};
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { cn, formatShortDate } from "@/lib/utils";
import { MemberScorecard } from "./admin/MemberScorecard";
import { ActivityFeed } from "./admin/ActivityFeed";

export function AdminView() {
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const auth = useWorkspaceStore((s) => s.auth);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const whatsappRules = useWorkspaceStore((s) => s.whatsappRules);
  const whatsappLogs = useWorkspaceStore((s) => s.whatsappLogs);
  const workflows = useWorkspaceStore((s) => s.workflows);

  const addTeamMember = useWorkspaceStore((s) => s.addTeamMember);
  const removeTeamMember = useWorkspaceStore((s) => s.removeTeamMember);
  const rebalanceWorkload = useWorkspaceStore((s) => s.rebalanceWorkload);
  const addPlatformTask = useWorkspaceStore((s) => s.addPlatformTask);
  const updatePlatformTask = useWorkspaceStore((s) => s.updatePlatformTask);
  const addTaskChatMessage = useWorkspaceStore((s) => s.addTaskChatMessage);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const setView = useWorkspaceStore((s) => s.setView);
  const markMessageReviewed = useWorkspaceStore((s) => s.markMessageReviewed);
  const updateWhatsAppRules = useWorkspaceStore((s) => s.updateWhatsAppRules);
  const sendWhatsAppAlert = useWorkspaceStore((s) => s.sendWhatsAppAlert);
  const toggleWorkflow = useWorkspaceStore((s) => s.toggleWorkflow);
  const addWorkflow = useWorkspaceStore((s) => s.addWorkflow);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const assignableMembers = useMemo(
    () => teamMembers.filter((m) => m.role !== "Admin"),
    [teamMembers]
  );
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDescription, setAssignDescription] = useState("");
  const [assignSubtaskDraft, setAssignSubtaskDraft] = useState("");
  const [assignSubtasks, setAssignSubtasks] = useState<string[]>([]);
  const [assignProjectId, setAssignProjectId] = useState(projects[0]?.id ?? "proj-core");
  const [assignPriority, setAssignPriority] = useState<PriorityLevel>("High");
  const [assignDue, setAssignDue] = useState("2027-01-08");
  const [assignMemberNames, setAssignMemberNames] = useState<string[]>([]);
  const [assignError, setAssignError] = useState("");

  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Developer");

  const [wfName, setWfName] = useState("");
  const [wfTrigger, setWfTrigger] = useState("Status changes to In Review");
  const [wfAction, setWfAction] = useState("Notify Admin + Send WhatsApp");
  const [addingWf, setAddingWf] = useState(false);
  const [trackFilter, setTrackFilter] = useState<"all" | TaskStatus>("all");
  const [selectedMemberFilter, setSelectedMemberFilter] = useState<string | null>(null);
  const [trackSearch, setTrackSearch] = useState("");
  const [trackProject, setTrackProject] = useState<string>("all");
  const [trackPriority, setTrackPriority] = useState<"all" | PriorityLevel>("all");
  const [trackOverdueOnly, setTrackOverdueOnly] = useState(false);
  const [trackSort, setTrackSort] = useState<"newest" | "due" | "attention" | "priority">("newest");

  function isTaskOverdue(dueDate: string, status: TaskStatus): boolean {
    if (status === "Done") return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate.trim());
    if (!match) return false;
    const due = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59);
    return due.getTime() < Date.now();
  }

  const memberScopedTasks = useMemo(() => {
    if (!selectedMemberFilter) return platformTasks;
    return platformTasks.filter((t) =>
      (t.assignees?.length ? t.assignees : [t.assignee]).some(
        (a) => a.name.trim().toLowerCase() === selectedMemberFilter.toLowerCase()
      )
    );
  }, [platformTasks, selectedMemberFilter]);

  const statusCounts = useMemo(() => {
    const map: Record<TaskStatus, number> = {
      "To Do": 0,
      "In Progress": 0,
      Doubt: 0,
      Stuck: 0,
      "In Review": 0,
      Done: 0,
    };
    for (const t of memberScopedTasks) map[t.status] = (map[t.status] ?? 0) + 1;
    return map;
  }, [memberScopedTasks]);

  const overdueCount = useMemo(
    () => memberScopedTasks.filter((t) => isTaskOverdue(t.dueDate, t.status)).length,
    [memberScopedTasks]
  );

  const trackedTasks = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    const list = memberScopedTasks.filter((t) => {
      if (trackFilter !== "all" && t.status !== trackFilter) return false;
      if (trackProject !== "all" && t.projectId !== trackProject) return false;
      if (trackPriority !== "all" && t.priority !== trackPriority) return false;
      if (trackOverdueOnly && !isTaskOverdue(t.dueDate, t.status)) return false;
      if (q) {
        const membersStr = (t.assignees?.length ? t.assignees : [t.assignee])
          .map((m) => m.name.toLowerCase())
          .join(" ");
        const projName = (
          projects.find((p) => p.id === t.projectId)?.name ?? ""
        ).toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !membersStr.includes(q) &&
          !projName.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    const priorityRank: Record<PriorityLevel, number> = { High: 0, Medium: 1, Low: 2 };
    const statusRank: Record<TaskStatus, number> = {
      Stuck: 0,
      Doubt: 1,
      "In Progress": 2,
      "In Review": 3,
      "To Do": 4,
      Done: 5,
    };

    const sorted = [...list];
    if (trackSort === "due") {
      sorted.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    } else if (trackSort === "attention") {
      sorted.sort((a, b) => statusRank[a.status] - statusRank[b.status]);
    } else if (trackSort === "priority") {
      sorted.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
    }
    return sorted;
  }, [
    memberScopedTasks,
    trackFilter,
    trackProject,
    trackPriority,
    trackOverdueOnly,
    trackSearch,
    trackSort,
    projects,
  ]);

  const hasActiveTrackerFilters =
    trackFilter !== "all" ||
    selectedMemberFilter !== null ||
    trackSearch.trim() !== "" ||
    trackProject !== "all" ||
    trackPriority !== "all" ||
    trackOverdueOnly ||
    trackSort !== "newest";

  const isPrem = userPlan === "premium";

  const workload = useMemo(() => {
    const open = platformTasks.filter((t) => t.status !== "Done");
    return assignableMembers.map((member) => {
      const count = open.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (a) => a.name.trim().toLowerCase() === member.name.trim().toLowerCase()
        )
      ).length;
      const pct = Math.min(100, Math.round((count / Math.max(1, open.length)) * 100));
      return { member, count, pct };
    });
  }, [platformTasks, assignableMembers]);

  const riskItems = useMemo(() => {
    const loadMap = new Map(workload.map((w) => [w.member.name, w.count]));
    return platformTasks
      .filter((t) => t.status !== "Done")
      .map((t) => {
        const remaining = t.subtasks.filter((s) => !s.completed).length;
        const ownerLoad = loadMap.get(t.assignee.name) ?? 1;
        const score =
          (t.priority === "High" ? 2 : t.priority === "Medium" ? 1 : 0) +
          (remaining >= 2 ? 2 : remaining) +
          (ownerLoad >= 3 ? 2 : 0);
        const level = score >= 5 ? "High Risk" : score >= 3 ? "Medium" : "On Track";
        return { task: t, remaining, ownerLoad, level };
      });
  }, [platformTasks, workload]);

  const reviewThreads = useMemo(() => {
    const list: {
      taskId: string;
      taskTitle: string;
      msgId: string;
      author: string;
      text: string;
      time: string;
      flagged: boolean;
      reviewed: boolean;
    }[] = [];
    for (const t of platformTasks) {
      for (const m of t.messages) {
        if (m.flagged || m.reviewed) {
          list.push({
            taskId: t.id,
            taskTitle: t.title,
            msgId: m.id,
            author: m.author,
            text: m.text,
            time: m.time,
            flagged: Boolean(m.flagged),
            reviewed: Boolean(m.reviewed),
          });
        }
      }
    }
    return list;
  }, [platformTasks]);

  function handleSimulateWA() {
    if (!isPrem) {
      setUpgradeModalOpen(true);
      return;
    }
    const fallbackName = teamMembers[1]?.name ?? teamMembers[0]?.name ?? "Team";
    sendWhatsAppAlert(
      fallbackName,
      `Reminder (${whatsappRules.phone}): Check open High-priority tasks before 6:00 PM.`,
      "Manual Test"
    );
  }

  function handleAddWorkflow(e: React.FormEvent) {
    e.preventDefault();
    if (!isPrem) {
      setUpgradeModalOpen(true);
      return;
    }
    if (!wfName.trim()) return;
    addWorkflow(wfName, wfTrigger, wfAction);
    setWfName("");
    setAddingWf(false);
  }

  const selectedAssignMembers = assignableMembers.filter((m) =>
    assignMemberNames.includes(m.name)
  );

  function toggleAssignMember(member: TeamMember) {
    setAssignError("");
    setAssignMemberNames((prev) => {
      const exists = prev.includes(member.name);
      if (exists) {
        return prev.filter((n) => n !== member.name);
      }
      return [...prev, member.name];
    });
  }

  function handleAddMemberSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const added = addTeamMember(newMemberName, newMemberRole);
    if (added) {
      setAssignMemberNames((prev) => [...prev, added.name]);
      setAssignError("");
      setNewMemberName("");
      setNewMemberRole("Developer");
      setAddingMember(false);
    }
  }

  function handleAdminAssignTask(e: React.FormEvent) {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    if (selectedAssignMembers.length === 0) {
      setAssignError("Select at least 1 team member to assign this task.");
      return;
    }
    setAssignError("");
    const safeProjectId = projects.some((p) => p.id === assignProjectId)
      ? assignProjectId
      : projects[0]?.id ?? "proj-core";
    const pendingDraft = assignSubtaskDraft.trim();
    const finalSubtasks = pendingDraft
      ? [...assignSubtasks, pendingDraft]
      : assignSubtasks;

    const id = addPlatformTask({
      title: assignTitle.trim(),
      description: assignDescription.trim() || undefined,
      projectId: safeProjectId,
      priority: assignPriority,
      dueDate: assignDue,
      assignees: selectedAssignMembers,
      subtasks: finalSubtasks,
    });
    setAssignTitle("");
    setAssignDescription("");
    setAssignSubtaskDraft("");
    setAssignSubtasks([]);
    setActiveGroupChatTaskId(id);
    pushToast(
      `Assigned "${assignTitle.trim()}" to ${selectedAssignMembers.map((m) => m.name).join(", ")}`
    );
  }

  function handleExportCSV() {
    if (trackedTasks.length === 0) return;

    const escapeCell = (raw: string | number): string => {
      const s = String(raw ?? "");
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };

    const header = [
      "Task Title",
      "Project",
      "Assigned Members",
      "Status",
      "Priority",
      "Due Date",
      "Overdue",
      "Subtasks Completed",
      "Subtasks Total",
      "Progress %",
      "Messages",
      "Description",
    ];

    const rows = trackedTasks.map((t) => {
      const projName = projects.find((p) => p.id === t.projectId)?.name ?? "";
      const members = (t.assignees?.length ? t.assignees : [t.assignee])
        .filter((m) => m.role !== "Admin")
        .map((m) => `${m.name} (${m.role})`)
        .join("; ");
      const doneSubs = t.subtasks.filter((s) => s.completed).length;
      const pct =
        t.subtasks.length > 0
          ? Math.round((doneSubs / t.subtasks.length) * 100)
          : 0;
      const overdue = isTaskOverdue(t.dueDate, t.status) ? "Yes" : "No";
      return [
        t.title,
        projName,
        members,
        t.status,
        t.priority,
        formatShortDate(t.dueDate),
        overdue,
        doneSubs,
        t.subtasks.length,
        `${pct}%`,
        t.messages.length,
        t.description,
      ]
        .map(escapeCell)
        .join(",");
    });

    const csv = [header.map(escapeCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `nuvio-task-report-${stamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast(`Exported ${trackedTasks.length} task(s) to CSV`);
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-4 sm:px-8 py-5 sm:py-6 pb-8">
      <div className="mx-auto max-w-[1140px] space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-[24px] sm:text-[30px] font-bold tracking-[-0.025em] leading-tight text-[#EBEBEB]">
              <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-[#529CCA]" />
              Admin &amp; Operations
            </h1>
            <p className="mt-1 text-[13px] leading-relaxed text-[#9B9A97]">
              Assign tasks to multi-member teams, oversee every task group chat, balance workload, and manage automations.
            </p>
          </div>
          {!isPrem && (
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Unlock Premium Automations
            </button>
          )}
        </div>

        {/* Row 0: Admin Assign Task to Team + All Group Chats Oversight */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Assign Task to Team */}
          <form
            onSubmit={handleAdminAssignTask}
            className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3"
          >
            <div>
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <UserPlus className="h-4 w-4 text-[#2383E2]" />
                Assign Task to Team
              </h2>
              <p className="text-[11.5px] text-[#9B9A97]">
                Select 1–5 members — a shared group chat is created automatically.
              </p>
            </div>

            <input
              type="text"
              required
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              placeholder="Task title (e.g., Launch Checkout QA Review)..."
              className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-3 text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
            />

            <textarea
              rows={2}
              value={assignDescription}
              onChange={(e) => setAssignDescription(e.target.value)}
              placeholder="Optional description, instructions, or links..."
              className="w-full resize-none rounded-md border border-white/10 bg-[#191919] px-3 py-2 text-[12px] leading-relaxed text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
            />

            {/* Optional initial subtasks */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={assignSubtaskDraft}
                  onChange={(e) => setAssignSubtaskDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const clean = assignSubtaskDraft.trim();
                      if (!clean) return;
                      setAssignSubtasks((prev) => [...prev, clean]);
                      setAssignSubtaskDraft("");
                    }
                  }}
                  placeholder="Add checklist subtask (press Enter)..."
                  className="h-8 flex-1 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = assignSubtaskDraft.trim();
                    if (!clean) return;
                    setAssignSubtasks((prev) => [...prev, clean]);
                    setAssignSubtaskDraft("");
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>
              {assignSubtasks.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {assignSubtasks.map((st, idx) => (
                    <span
                      key={`${st}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#191919] px-2.5 py-0.5 text-[11px] text-[#C8C7C4]"
                    >
                      <span className="truncate max-w-[180px]">{st}</span>
                      <button
                        type="button"
                        aria-label={`Remove subtask ${st}`}
                        onClick={() =>
                          setAssignSubtasks((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-[#6E6E6E] hover:text-[#E06C65]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12px]">
              <select
                value={assignProjectId}
                onChange={(e) => setAssignProjectId(e.target.value)}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={assignPriority}
                onChange={(e) => setAssignPriority(e.target.value as PriorityLevel)}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
              <input
                type="date"
                value={assignDue}
                onChange={(e) => setAssignDue(e.target.value)}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-[#9B9A97]">
                  Assign team members ({selectedAssignMembers.length} selected):
                </p>
                <button
                  type="button"
                  onClick={() => setAddingMember((v) => !v)}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#529CCA] hover:bg-[#1D2D3E]"
                >
                  <UserPlus className="h-3 w-3" />
                  Add member
                </button>
              </div>
              {assignableMembers.length === 0 ? (
                <p className="rounded-md border border-dashed border-white/10 px-3 py-2 text-[11.5px] text-[#9B9A97]">
                  No team members yet — click &ldquo;Add member&rdquo; above.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {assignableMembers.map((m) => {
                    const selected = assignMemberNames.includes(m.name);
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => toggleAssignMember(m)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                          selected
                            ? "border-[#2383E2] bg-[#1D2D3E] text-[#EBEBEB] font-medium"
                            : "border-white/10 bg-[#191919] text-[#9B9A97] hover:text-[#EBEBEB]"
                        )}
                      >
                        <Avatar initials={m.initials} color={m.color} size="xs" />
                        <span>{m.name}</span>
                        <span className="text-[10px] opacity-70">• {m.role}</span>
                        <span className="text-[10px] opacity-80">
                          {selected ? "✓" : "+"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {assignError && (
                <p className="mt-1.5 text-[11.5px] text-[#E06C65]">{assignError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!assignTitle.trim() || selectedAssignMembers.length === 0}
              className="h-9 w-full rounded-md bg-[#2383E2] text-[12.5px] font-medium text-white hover:bg-[#1B72C7] disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              Assign Task &amp; Create Group Chat ({selectedAssignMembers.length} member{selectedAssignMembers.length === 1 ? "" : "s"})
            </button>
          </form>

          {/* All Group Chats Oversight */}
          <section className="flex flex-col rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                  <MessageSquare className="h-4 w-4 text-[#A78BFA]" />
                  All Group Chats Overview
                </h2>
                <p className="text-[11.5px] text-[#9B9A97]">
                  Inspect any team chat across the workspace
                </p>
              </div>
              <span className="rounded-full bg-[#2A2A2A] px-2 py-0.5 text-[10.5px] text-[#9B9A97]">
                {platformTasks.length} {platformTasks.length === 1 ? "chat" : "chats"}
              </span>
            </div>

            <div className="max-h-[228px] space-y-2 overflow-y-auto ws-scroll pr-1">
              {platformTasks.map((t) => {
                const adminUser = teamMembers.find((m) => m.role === "Admin");
                const members = t.assignees?.length ? t.assignees : [t.assignee];
                const chatParticipants = [...members];
                if (
                  adminUser &&
                  !chatParticipants.some(
                    (m) =>
                      m.name.trim().toLowerCase() ===
                      adminUser.name.trim().toLowerCase()
                  )
                ) {
                  chatParticipants.push(adminUser);
                }
                const flagged = t.messages.filter((m) => m.flagged).length;
                const last = t.messages[t.messages.length - 1];
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#191919] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[12.5px] font-medium text-[#EBEBEB]">
                          {t.title}
                        </p>
                        {flagged > 0 && (
                          <span className="shrink-0 rounded-full bg-[#3D2222] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#E06C65]">
                            {flagged} flagged
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[10.5px] text-[#6E6E6E]">
                        <AvatarGroup
                          size="xs"
                          members={chatParticipants.slice(0, 4).map((m) => ({
                            initials: m.initials,
                            color: m.color,
                            name: `${m.name} (${m.role})`,
                          }))}
                          extraCount={Math.max(0, chatParticipants.length - 4)}
                        />
                        <span className="truncate">
                          {chatParticipants.length} in chat • {t.messages.length} msg •{" "}
                          {last ? `${last.author}: ${last.text}` : "Empty"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGroupChatTaskId(t.id);
                        setView("group-chats");
                      }}
                      className="shrink-0 rounded-md border border-white/10 bg-[#242424] px-2.5 py-1 text-[11px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
                    >
                      Inspect Chat
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Feature 1: Member Performance Scorecard */}
        <MemberScorecard
          members={assignableMembers}
          tasks={platformTasks}
          selectedMember={selectedMemberFilter}
          onSelectMember={setSelectedMemberFilter}
        />

        {/* Row 0.25: Admin Task Status Tracker (Track In Progress, Doubt, Stuck, Done) */}
        <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <AlertTriangle className="h-4 w-4 text-[#D99B43]" />
                Task Status Tracker
                {selectedMemberFilter && (
                  <span className="rounded-full bg-[#1D2D3E] px-2 py-0.5 text-[10.5px] font-medium text-[#529CCA]">
                    {selectedMemberFilter}
                  </span>
                )}
              </h2>
              <p className="text-[11.5px] text-[#9B9A97]">
                Track progress across every member task — spot Doubt &amp; Stuck items immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(statusCounts.Doubt > 0 || statusCounts.Stuck > 0) && (
                <span className="rounded-full bg-[#3D2222] px-2.5 py-0.5 text-[11px] font-semibold text-[#E06C65]">
                  {statusCounts.Doubt + statusCounts.Stuck} need attention
                </span>
              )}
              <button
                type="button"
                disabled={trackedTasks.length === 0}
                onClick={handleExportCSV}
                title="Download filtered task status report as CSV"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/10 bg-[#242424] px-3 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV ({trackedTasks.length})
              </button>
            </div>
          </div>

          {/* Clickable KPI filter cards */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            <button
              type="button"
              onClick={() => setTrackFilter("all")}
              className={cn(
                "rounded-lg border px-3 py-2 text-left transition-colors",
                trackFilter === "all"
                  ? "border-[#2383E2] bg-[#1D2D3E]"
                  : "border-white/[0.06] bg-[#191919] hover:bg-[#262626]"
              )}
            >
              <p className="text-[10.5px] font-medium text-[#9B9A97]">Total</p>
              <p className="mt-0.5 text-[18px] font-bold text-[#EBEBEB]">
                {memberScopedTasks.length}
              </p>
            </button>
            {TRACK_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setTrackFilter(st)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left transition-colors",
                  trackFilter === st
                    ? "border-[#2383E2] ring-1 ring-[#2383E2]/40"
                    : "border-white/[0.06] hover:border-white/15",
                  TRACK_BADGE[st]
                )}
              >
                <p className="truncate text-[10.5px] font-medium opacity-90">{st}</p>
                <p className="mt-0.5 text-[18px] font-bold">{statusCounts[st]}</p>
              </button>
            ))}
          </div>

          {/* Search, Filter & Sort Toolbar */}
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E6E]" />
              <input
                type="text"
                value={trackSearch}
                onChange={(e) => setTrackSearch(e.target.value)}
                placeholder="Search tasks, members, or projects..."
                className="h-8 w-full rounded-md border border-white/10 bg-[#191919] pl-8 pr-7 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
              />
              {trackSearch && (
                <button
                  type="button"
                  aria-label="Clear task search"
                  onClick={() => setTrackSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <select
                aria-label="Filter by project"
                value={trackProject}
                onChange={(e) => setTrackProject(e.target.value)}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              >
                <option value="all">All projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by priority"
                value={trackPriority}
                onChange={(e) => setTrackPriority(e.target.value as "all" | PriorityLevel)}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              >
                <option value="all">All priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                aria-label="Sort tracked tasks"
                value={trackSort}
                onChange={(e) =>
                  setTrackSort(e.target.value as "newest" | "due" | "attention" | "priority")
                }
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
              >
                <option value="newest">Sort: Newest</option>
                <option value="due">Sort: Due Date</option>
                <option value="attention">Sort: Stuck &amp; Doubt first</option>
                <option value="priority">Sort: Priority</option>
              </select>

              <button
                type="button"
                onClick={() => setTrackOverdueOnly((v) => !v)}
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors whitespace-nowrap",
                  trackOverdueOnly
                    ? "border-[#D99B43]/60 bg-[#3B2E1E] text-[#D99B43]"
                    : "border-white/10 bg-[#191919] text-[#9B9A97] hover:text-[#EBEBEB]"
                )}
              >
                Overdue ({overdueCount})
              </button>

              {hasActiveTrackerFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setTrackFilter("all");
                    setSelectedMemberFilter(null);
                    setTrackSearch("");
                    setTrackProject("all");
                    setTrackPriority("all");
                    setTrackOverdueOnly(false);
                    setTrackSort("newest");
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[#529CCA] hover:bg-[#1D2D3E]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Live tracking table */}
          {trackedTasks.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-[12px] text-[#6E6E6E]">
              {platformTasks.length === 0
                ? "No tasks assigned yet."
                : "No tasks match your current filters."}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
              <table className="w-full min-w-[700px] border-collapse text-left text-[12px]">
                <thead className="border-b border-white/[0.08] bg-[#191919] text-[11px] font-medium text-[#9B9A97]">
                  <tr>
                    <th className="py-2 px-3">Task</th>
                    <th className="py-2 px-3">Assigned Members</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Priority</th>
                    <th className="py-2 px-3">Due</th>
                    <th className="py-2 px-3">Subtasks</th>
                    <th className="py-2 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] bg-[#191919]">
                  {trackedTasks.map((t) => {
                    const members = (t.assignees?.length ? t.assignees : [t.assignee]).filter(
                      (m) => m.role !== "Admin"
                    );
                    const doneSubs = t.subtasks.filter((s) => s.completed).length;
                    const subPct =
                      t.subtasks.length > 0
                        ? Math.round((doneSubs / t.subtasks.length) * 100)
                        : 0;
                    const overdue = isTaskOverdue(t.dueDate, t.status);
                    const proj = projects.find((p) => p.id === t.projectId);
                    return (
                      <tr
                        key={t.id}
                        className={cn(
                          "transition-colors hover:bg-[#242424]",
                          t.status === "Stuck" && "bg-[#3D2222]/40",
                          t.status === "Doubt" && "bg-[#2D243B]"
                        )}
                      >
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-[#EBEBEB]">{t.title}</p>
                          {proj && (
                            <p className="text-[10.5px] text-[#6E6E6E]">{proj.name}</p>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <AvatarGroup
                              size="xs"
                              members={members.slice(0, 3).map((m) => ({
                                initials: m.initials,
                                color: m.color,
                                name: `${m.name} (${m.role})`,
                              }))}
                              extraCount={Math.max(0, members.length - 3)}
                            />
                            <span className="truncate max-w-[140px] text-[11px] text-[#9B9A97]">
                              {members.map((m) => m.name.split(" ")[0]).join(", ")}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            aria-label={`Admin status for ${t.title}`}
                            value={t.status}
                            onChange={(e) =>
                              updatePlatformTask(t.id, {
                                status: e.target.value as TaskStatus,
                              })
                            }
                            className={cn(
                              "rounded-full border border-transparent px-2 py-0.5 text-[10.5px] font-medium outline-none cursor-pointer",
                              TRACK_BADGE[t.status]
                            )}
                          >
                            {TRACK_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-[#242424] text-[#EBEBEB]"
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-[#9B9A97]">
                          {t.priority}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={cn(
                              "text-[11px] tabular-nums",
                              overdue ? "font-semibold text-[#E06C65]" : "text-[#9B9A97]"
                            )}
                          >
                            {formatShortDate(t.dueDate)}
                          </span>
                          {overdue && (
                            <span className="ml-1.5 rounded bg-[#3D2222] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#E06C65]">
                              Overdue
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="w-[100px] space-y-1">
                            <div className="flex items-center justify-between text-[10.5px] tabular-nums text-[#9B9A97]">
                              <span>
                                {doneSubs}/{t.subtasks.length}
                              </span>
                              <span>{subPct}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all",
                                  subPct === 100 && t.subtasks.length > 0
                                    ? "bg-[#4DAB78]"
                                    : "bg-[#2383E2]"
                                )}
                                style={{ width: `${subPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {(t.status === "Doubt" || t.status === "Stuck") && (
                              <button
                                type="button"
                                onClick={() => {
                                  updatePlatformTask(t.id, { status: "In Progress" });
                                  pushToast(`Resolved "${t.title}" → In Progress`);
                                }}
                                title="Mark resolved and move back to In Progress"
                                className="inline-flex items-center gap-1 rounded-md bg-[#1C3829] px-2 py-1 text-[10.5px] font-medium text-[#4DAB78] hover:opacity-90 whitespace-nowrap"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Resolve
                              </button>
                            )}
                            {(t.status === "Doubt" || t.status === "Stuck" || overdue) && (
                              <button
                                type="button"
                                onClick={() => {
                                  const mentions = members
                                    .map((m) => `@${m.name.split(" ")[0]}`)
                                    .join(" ");
                                  const reason =
                                    t.status === "Doubt" || t.status === "Stuck"
                                      ? `currently ${t.status}`
                                      : `overdue since ${formatShortDate(t.dueDate)}`;
                                  addTaskChatMessage(t.id, {
                                    author: auth.user.name,
                                    initials: auth.user.initials,
                                    color: auth.user.color,
                                    kind: "text",
                                    isAdminPost: true,
                                    text: `${mentions || "Team"} — Admin check-in: please share a quick update on "${t.title}" (${reason}).`,
                                  });
                                  pushToast(`Sent nudge in "${t.title}" group chat`);
                                }}
                                title="Post a quick reminder in the task's group chat"
                                className="inline-flex items-center gap-1 rounded-md bg-[#3B2E1E] px-2 py-1 text-[10.5px] font-medium text-[#D99B43] hover:opacity-90 whitespace-nowrap"
                              >
                                <BellRing className="h-3 w-3" />
                                Nudge
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setActiveGroupChatTaskId(t.id);
                                setView("group-chats");
                              }}
                              className="rounded-md border border-white/10 bg-[#242424] px-2 py-1 text-[10.5px] font-medium text-[#529CCA] hover:bg-[#2F2F2F] whitespace-nowrap"
                            >
                              Chat ({t.messages.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setView("tasks");
                                setActiveTaskId(t.id);
                              }}
                              className="rounded-md border border-white/10 bg-[#242424] px-2 py-1 text-[10.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] whitespace-nowrap"
                            >
                              Open
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Row 0.5: Team Members Management (Add / Remove Members) */}
        <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <Users className="h-4 w-4 text-[#4DAB78]" />
                Team Members ({teamMembers.length})
              </h2>
              <p className="text-[11.5px] text-[#9B9A97]">
                Add or remove members — updates task assignments, group chats, workload, and /login immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddingMember((v) => !v)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Member
            </button>
          </div>

          {addingMember && (
            <form
              onSubmit={handleAddMemberSubmit}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#191919] p-3"
            >
              <input
                type="text"
                autoFocus
                required
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Full name (e.g., Neha P.)..."
                className="h-8 min-w-[180px] flex-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
              />
              <select
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
                className="h-8 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[12px] text-[#EBEBEB] outline-none"
              >
                <option value="Developer">Developer</option>
                <option value="Frontend Engineer">Frontend Engineer</option>
                <option value="Backend Engineer">Backend Engineer</option>
                <option value="Design Lead">Design Lead</option>
                <option value="QA Lead">QA Lead</option>
                <option value="Product Manager">Product Manager</option>
                <option value="Marketing">Marketing</option>
              </select>
              <button
                type="submit"
                className="h-8 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
              >
                Save Member
              </button>
              <button
                type="button"
                onClick={() => setAddingMember(false)}
                aria-label="Cancel adding member"
                className="rounded p-1 text-[#6E6E6E] hover:text-[#EBEBEB]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member) => {
              const assignedCount = platformTasks.filter((t) =>
                (t.assignees?.length ? t.assignees : [t.assignee]).some(
                  (a) => a.name === member.name
                )
              ).length;
              const isProtected =
                member.role === "Admin" || auth.user.name === member.name;

              return (
                <div
                  key={member.name}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#191919] px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      initials={member.initials}
                      color={member.color}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#EBEBEB]">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-[#6E6E6E]">
                        {member.role} • {assignedCount} task(s)
                      </p>
                    </div>
                  </div>

                  {isProtected ? (
                    <span className="shrink-0 rounded bg-[#1D2D3E] px-2 py-0.5 text-[10px] font-semibold text-[#529CCA]">
                      ADMIN
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        removeTeamMember(member.name);
                        setAssignMemberNames((prev) =>
                          prev.filter((n) => n !== member.name)
                        );
                      }}
                      title={`Remove ${member.name}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2 py-1 text-[11px] font-medium text-[#E06C65] hover:bg-[#3D2222] transition-colors"
                    >
                      <UserMinus className="h-3 w-3" />
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature 4: Live Activity & Audit Feed */}
        <ActivityFeed
          tasks={platformTasks}
          onOpenChat={(taskId) => {
            setActiveGroupChatTaskId(taskId);
            setView("group-chats");
          }}
        />

        {/* Row 1: Smart Workload + Deadline Risk Prediction */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Smart Workload Distribution */}
          <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                  <Users className="h-4 w-4 text-[#529CCA]" />
                  Smart Workload Distribution
                </h2>
                <p className="text-[11.5px] text-[#9B9A97]">
                  Live open task load across team members
                </p>
              </div>
              <button
                type="button"
                onClick={rebalanceWorkload}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[11.5px] font-medium text-white hover:bg-[#1B72C7]"
              >
                <Sparkles className="h-3 w-3" />
                Auto-Rebalance
              </button>
            </div>

            <div className="space-y-3">
              {workload.map(({ member, count, pct }) => (
                <div key={member.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-2 font-medium text-[#EBEBEB]">
                      <Avatar
                        initials={member.initials}
                        color={member.color}
                        size="xs"
                      />
                      {member.name}
                      <span className="text-[11px] font-normal text-[#6E6E6E]">
                        ({member.role})
                      </span>
                    </span>
                    <span className="text-[11.5px] text-[#9B9A97]">
                      {count} open • {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-300",
                        pct >= 85
                          ? "bg-[#E06C65]"
                          : pct >= 55
                          ? "bg-[#D99B43]"
                          : "bg-[#4DAB78]"
                      )}
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Deadline Risk Prediction */}
          <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                  <AlertTriangle className="h-4 w-4 text-[#D99B43]" />
                  Deadline Risk Prediction
                </h2>
                <p className="text-[11.5px] text-[#9B9A97]">
                  Scored from priority, remaining subtasks &amp; assignee load
                </p>
              </div>
              {!isPrem && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3B2E1E] px-2 py-0.5 text-[10.5px] font-medium text-[#D99B43]">
                  <Lock className="h-2.5 w-2.5" />
                  PRO
                </span>
              )}
            </div>

            {!isPrem ? (
              <div className="flex min-h-[160px] flex-col items-center justify-center rounded-lg border border-dashed border-white/10 bg-[#191919] p-5 text-center">
                <Lock className="mb-2 h-5 w-5 text-[#D99B43]" />
                <p className="text-[13px] font-semibold text-[#EBEBEB]">
                  Premium Analytics Feature
                </p>
                <p className="mt-1 max-w-xs text-[11.5px] text-[#9B9A97]">
                  Upgrade to inspect live slip-risk alerts before deadlines are missed.
                </p>
                <button
                  type="button"
                  onClick={() => setUpgradeModalOpen(true)}
                  className="mt-3 rounded-md bg-[#2383E2] px-3 py-1.5 text-[11.5px] font-medium text-white"
                >
                  Upgrade to Premium
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto ws-scroll pr-1">
                {riskItems.map(({ task, remaining, ownerLoad, level }) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      setView("tasks");
                      setActiveTaskId(task.id);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#191919] px-3 py-2 text-left hover:bg-[#2A2A2A]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-[#EBEBEB]">
                        {task.title}
                      </p>
                      <p className="text-[10.5px] text-[#6E6E6E]">
                        {task.assignee.name} ({ownerLoad} open) • {remaining} subtask(s) left
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                        level === "High Risk"
                          ? "bg-[#3D2222] text-[#E06C65]"
                          : level === "Medium"
                          ? "bg-[#3B2E1E] text-[#D99B43]"
                          : "bg-[#1C3829] text-[#4DAB78]"
                      )}
                    >
                      {level}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Row 2: Admin Conversation Review */}
        <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#202020]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
            <div>
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <Flag className="h-4 w-4 text-[#E06C65]" />
                Admin Monitoring &amp; Conversation Review
              </h2>
              <p className="text-[11.5px] text-[#9B9A97]">
                Review flagged task chat discussions and mark resolved
              </p>
            </div>
            <span className="rounded-full bg-[#2A2A2A] px-2.5 py-0.5 text-[11px] text-[#9B9A97]">
              {reviewThreads.filter((r) => r.flagged).length} flagged
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {reviewThreads.length === 0 ? (
              <div className="py-10 text-center text-[12.5px] text-[#6E6E6E]">
                All conversations look clear. Flag any message in a Task Group Chat to review it here.
              </div>
            ) : (
              reviewThreads.map((item) => (
                <div
                  key={item.msgId}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[12.5px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#EBEBEB]">
                        {item.taskTitle}
                      </span>
                      <span className="text-[11px] text-[#6E6E6E]">
                        {item.author} • {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#9B9A97]">{item.text}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setView("tasks");
                        setActiveTaskId(item.taskId);
                      }}
                      className="rounded border border-white/10 bg-[#242424] px-2.5 py-1 text-[11px] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                    >
                      Open Thread
                    </button>
                    {item.flagged ? (
                      <button
                        type="button"
                        onClick={() => markMessageReviewed(item.taskId, item.msgId)}
                        className="inline-flex items-center gap-1 rounded bg-[#1C3829] px-2.5 py-1 text-[11px] font-medium text-[#4DAB78]"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Resolve
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#4DAB78]">Resolved</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Row 3: WhatsApp Automation + Workflows */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* WhatsApp Automation */}
          <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <MessageCircle className="h-4 w-4 text-[#4DAB78]" />
                WhatsApp Automation
              </h2>
              {!isPrem && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3B2E1E] px-2 py-0.5 text-[10.5px] font-medium text-[#D99B43]">
                  <Lock className="h-2.5 w-2.5" />
                  PRO
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={whatsappRules.phone}
                onChange={(e) => updateWhatsAppRules({ phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="h-8 flex-1 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] outline-none"
              />
              <button
                type="button"
                onClick={handleSimulateWA}
                className="h-8 rounded-md bg-[#2383E2] px-3 text-[11.5px] font-medium text-white hover:bg-[#1B72C7] whitespace-nowrap"
              >
                Send Test Alert
              </button>
            </div>

            <div className="space-y-2 text-[12px]">
              {(
                [
                  { key: "onAssigned", label: "Auto-message when task is assigned" },
                  { key: "onDueSoon", label: "24h deadline reminder dispatch" },
                  { key: "onStatusDone", label: "Status update when marked Done" },
                ] as const
              ).map((r) => (
                <label
                  key={r.key}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-white/[0.06] bg-[#191919] px-3 py-2"
                >
                  <span className="text-[#EBEBEB]">{r.label}</span>
                  <input
                    type="checkbox"
                    checked={whatsappRules[r.key]}
                    onChange={() => {
                      if (!isPrem) {
                        setUpgradeModalOpen(true);
                        return;
                      }
                      updateWhatsAppRules({ [r.key]: !whatsappRules[r.key] });
                    }}
                    className="accent-[#2383E2]"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
              <p className="text-[11px] font-medium text-[#6E6E6E]">
                Dispatch Log ({whatsappLogs.length})
              </p>
              <div className="max-h-[120px] space-y-1.5 overflow-y-auto ws-scroll pr-1">
                {whatsappLogs.map((l) => (
                  <div
                    key={l.id}
                    className="rounded border border-white/[0.05] bg-[#191919] px-2.5 py-1.5 text-[11px]"
                  >
                    <p className="font-medium text-[#EBEBEB]">
                      {l.recipient} •{" "}
                      <span className="font-normal text-[#4DAB78]">{l.trigger}</span>
                    </p>
                    <p className="text-[#9B9A97]">{l.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Workflows & Automations */}
          <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                <Workflow className="h-4 w-4 text-[#A78BFA]" />
                Workflows &amp; Rules
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (!isPrem) {
                    setUpgradeModalOpen(true);
                    return;
                  }
                  setAddingWf((v) => !v);
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#1D2D3E]"
              >
                <Plus className="h-3 w-3" />
                Add rule
                {!isPrem && <Lock className="h-2.5 w-2.5 text-[#D99B43]" />}
              </button>
            </div>

            {addingWf && (
              <form
                onSubmit={handleAddWorkflow}
                className="space-y-2 rounded-lg border border-white/10 bg-[#191919] p-3 text-[12px]"
              >
                <input
                  type="text"
                  autoFocus
                  value={wfName}
                  onChange={(e) => setWfName(e.target.value)}
                  placeholder="Rule name..."
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2.5 text-[#EBEBEB] outline-none"
                />
                <input
                  type="text"
                  value={wfTrigger}
                  onChange={(e) => setWfTrigger(e.target.value)}
                  placeholder="Trigger..."
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2.5 text-[#EBEBEB] outline-none"
                />
                <input
                  type="text"
                  value={wfAction}
                  onChange={(e) => setWfAction(e.target.value)}
                  placeholder="Action..."
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2.5 text-[#EBEBEB] outline-none"
                />
                <button
                  type="submit"
                  className="h-8 rounded bg-[#2383E2] px-3 font-medium text-white"
                >
                  Save workflow
                </button>
              </form>
            )}

            <div className="space-y-2">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#191919] p-3"
                >
                  <div>
                    <p className="text-[12.5px] font-medium text-[#EBEBEB]">
                      {wf.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9B9A97]">
                      When: {wf.trigger} → {wf.action}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wf.enabled}
                    onClick={() => {
                      if (!isPrem) {
                        setUpgradeModalOpen(true);
                        return;
                      }
                      toggleWorkflow(wf.id);
                    }}
                    className={cn(
                      "relative mt-0.5 h-[18px] w-8 shrink-0 rounded-full transition-colors",
                      wf.enabled && isPrem ? "bg-[#2383E2]" : "bg-[#4B4B4B]"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-transform",
                        wf.enabled && isPrem ? "left-[16px]" : "left-[2px]"
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
