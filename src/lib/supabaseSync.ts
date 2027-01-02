import { supabase } from "./supabaseClient";
import {
  PlatformTask,
  ProjectItem,
  TaskChatMessage,
  TeamMember,
} from "@/store/types";

export interface SupabaseSnapshot {
  teamMembers?: TeamMember[];
  projects?: ProjectItem[];
  platformTasks?: PlatformTask[];
  workspaceDocs?: Record<string, unknown>;
  personalDocs?: Record<string, unknown>;
}

const PERSONAL_DOC_KEYS = [
  "homeTasks",
  "xp",
  "habits",
  "habitLogs",
  "reminders",
  "goals",
  "focusSessions",
  "notifications",
  "notetakerSteps",
] as const;

function userDocKey(email?: string): string | null {
  const clean = (email ?? "").trim().toLowerCase();
  return clean ? `user:${clean}` : null;
}

function toMemberId(name: string): string {
  return `tm-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

export async function fetchSupabaseSnapshot(
  userEmail?: string
): Promise<SupabaseSnapshot | null> {
  if (!supabase) return null;

  const personalKey = userDocKey(userEmail);
  const docKeys = personalKey ? ["default", personalKey] : ["default"];

  const [membersRes, projectsRes, tasksRes, msgsRes, docsRes] = await Promise.all([
    supabase.from("team_members").select("*").order("created_at", { ascending: true }),
    supabase.from("projects").select("*").order("created_at", { ascending: true }),
    supabase.from("tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("task_messages").select("*").order("created_at", { ascending: true }),
    supabase.from("workspace_state_docs").select("key, payload").in("key", docKeys),
  ]);

  if (
    membersRes.error ||
    projectsRes.error ||
    tasksRes.error ||
    msgsRes.error
  ) {
    console.warn("Supabase fetch error:", {
      members: membersRes.error?.message,
      projects: projectsRes.error?.message,
      tasks: tasksRes.error?.message,
      msgs: msgsRes.error?.message,
    });
    return null;
  }

  const msgsByTask = new Map<string, TaskChatMessage[]>();
  for (const row of msgsRes.data ?? []) {
    const msg: TaskChatMessage = {
      id: row.id,
      author: row.author,
      initials: row.initials,
      color: row.color,
      time: row.time_label || "",
      kind: row.kind,
      text: row.text,
      duration: row.duration ?? undefined,
      audioUrl: row.audio_url ?? undefined,
      flagged: Boolean(row.flagged),
      reviewed: Boolean(row.reviewed),
      isAdminPost: Boolean(row.is_admin_post),
    };
    const arr = msgsByTask.get(row.task_id) ?? [];
    arr.push(msg);
    msgsByTask.set(row.task_id, arr);
  }

  const teamMembers: TeamMember[] = (membersRes.data ?? []).map((r) => ({
    name: r.name,
    initials: r.initials,
    color: r.color,
    role: r.role,
  }));

  const projects: ProjectItem[] = (projectsRes.data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    color: r.color,
    description: r.description ?? "",
  }));

  const fallbackMember: TeamMember = teamMembers[0] ?? {
    name: "Prajwal D.",
    initials: "PD",
    color: "#2383E2",
    role: "Admin",
  };

  const platformTasks: PlatformTask[] = (tasksRes.data ?? []).map((r) => {
    const rawAssignees = Array.isArray(r.assignees) ? (r.assignees as TeamMember[]) : [];
    const primary =
      rawAssignees.find((m) => m.name === r.assignee_name) ??
      rawAssignees[0] ??
      teamMembers.find((m) => m.name === r.assignee_name) ??
      fallbackMember;
    const assignees = rawAssignees.length > 0 ? rawAssignees : [primary];

    return {
      id: r.id,
      title: r.title,
      description: r.description ?? "",
      projectId: r.project_id ?? projects[0]?.id ?? "proj-core",
      status: r.status,
      priority: r.priority,
      assignee: primary,
      assignees,
      dueDate: r.due_date,
      recurring: r.recurring,
      subtasks: Array.isArray(r.subtasks) ? r.subtasks : [],
      attachments: Array.isArray(r.attachments) ? r.attachments : [],
      aiSummary: r.ai_summary ?? undefined,
      messages: msgsByTask.get(r.id) ?? [],
    };
  });

  const docsRows = (docsRes.data ?? []) as { key: string; payload: unknown }[];
  const defaultRow = docsRows.find((r) => r.key === "default");
  const personalRow = personalKey
    ? docsRows.find((r) => r.key === personalKey)
    : undefined;

  const rawDefault =
    defaultRow?.payload && typeof defaultRow.payload === "object"
      ? { ...(defaultRow.payload as Record<string, unknown>) }
      : undefined;

  // Strip legacy personal fields from shared default doc so users never overwrite each other
  if (rawDefault) {
    for (const k of PERSONAL_DOC_KEYS) {
      delete rawDefault[k];
    }
  }

  return {
    teamMembers: teamMembers.length > 0 ? teamMembers : undefined,
    projects: projects.length > 0 ? projects : undefined,
    platformTasks,
    workspaceDocs: rawDefault,
    personalDocs:
      personalRow?.payload && typeof personalRow.payload === "object"
        ? (personalRow.payload as Record<string, unknown>)
        : undefined,
  };
}

export function syncAddTeamMember(member: TeamMember) {
  if (!supabase) return;
  supabase
    .from("team_members")
    .upsert(
      {
        id: toMemberId(member.name),
        name: member.name,
        initials: member.initials,
        color: member.color,
        role: member.role,
      },
      { onConflict: "name" }
    )
    .then(({ error }) => {
      if (error) console.warn("Supabase add member error:", error.message);
    });
}

export function syncRemoveTeamMember(name: string) {
  if (!supabase) return;
  supabase
    .from("team_members")
    .delete()
    .eq("name", name)
    .then(({ error }) => {
      if (error) console.warn("Supabase remove member error:", error.message);
    });
}

export function syncUpsertProject(project: ProjectItem) {
  if (!supabase) return;
  supabase
    .from("projects")
    .upsert({
      id: project.id,
      name: project.name,
      color: project.color,
      description: project.description,
    })
    .then(({ error }) => {
      if (error) console.warn("Supabase upsert project error:", error.message);
    });
}

export async function syncUpsertTask(task: PlatformTask): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from("tasks").upsert({
    id: task.id,
    title: task.title,
    description: task.description,
    project_id: task.projectId,
    status: task.status,
    priority: task.priority,
    assignee_name: task.assignee.name,
    assignees: task.assignees,
    due_date: task.dueDate,
    recurring: task.recurring,
    subtasks: task.subtasks,
    attachments: task.attachments,
    ai_summary: task.aiSummary ?? null,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.warn("Supabase upsert task error:", error.message);
    return false;
  }
  return true;
}

export function syncUpsertTaskWithMessages(
  task: PlatformTask,
  messages: TaskChatMessage[]
) {
  if (!supabase) return;
  void (async () => {
    const ok = await syncUpsertTask(task);
    if (!ok) return;
    for (const msg of messages) {
      syncUpsertMessage(task.id, msg);
    }
  })();
}

export function syncDeleteTask(taskId: string) {
  if (!supabase) return;
  supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .then(({ error }) => {
      if (error) console.warn("Supabase delete task error:", error.message);
    });
}

export function syncUpsertMessage(taskId: string, msg: TaskChatMessage) {
  if (!supabase) return;
  supabase
    .from("task_messages")
    .upsert({
      id: msg.id,
      task_id: taskId,
      author: msg.author,
      initials: msg.initials,
      color: msg.color,
      time_label: msg.time,
      kind: msg.kind,
      text: msg.text,
      duration: msg.duration ?? null,
      audio_url: msg.audioUrl ?? null,
      flagged: Boolean(msg.flagged),
      reviewed: Boolean(msg.reviewed),
      is_admin_post: Boolean(msg.isAdminPost),
    })
    .then(({ error }) => {
      if (error) console.warn("Supabase upsert message error:", error.message);
    });
}

const ATTACHMENTS_BUCKET = "nuvio-attachments";

export async function uploadTaskFile(
  taskId: string,
  file: File | Blob,
  fileName: string
): Promise<{ publicUrl: string; storagePath: string } | null> {
  if (!supabase) return null;
  const safeName = fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "attachment";
  const storagePath = `${taskId}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .upload(storagePath, file, {
      upsert: true,
      contentType: file.type || "application/octet-stream",
    });

  if (error) {
    console.warn("Supabase storage upload error:", error.message);
    return null;
  }

  const { data } = supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .getPublicUrl(storagePath);

  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export function deleteTaskFile(storagePath?: string) {
  if (!supabase || !storagePath) return;
  supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .remove([storagePath])
    .then(({ error }) => {
      if (error) console.warn("Supabase storage delete error:", error.message);
    });
}

export function syncDeleteMessage(messageId: string) {
  if (!supabase) return;
  supabase
    .from("task_messages")
    .delete()
    .eq("id", messageId)
    .then(({ error }) => {
      if (error) console.warn("Supabase delete message error:", error.message);
    });
}

let docsDebounceTimer: number | null = null;
export function syncWorkspaceDocsDebounced(
  sharedPayload: Record<string, unknown>,
  personalPayload?: Record<string, unknown>,
  userEmail?: string
) {
  if (!supabase || typeof window === "undefined") return;
  if (docsDebounceTimer) window.clearTimeout(docsDebounceTimer);
  docsDebounceTimer = window.setTimeout(() => {
    const rows: { key: string; payload: Record<string, unknown>; updated_at: string }[] = [
      {
        key: "default",
        payload: sharedPayload,
        updated_at: new Date().toISOString(),
      },
    ];
    const personalKey = userDocKey(userEmail);
    if (personalKey && personalPayload) {
      rows.push({
        key: personalKey,
        payload: personalPayload,
        updated_at: new Date().toISOString(),
      });
    }
    supabase!
      .from("workspace_state_docs")
      .upsert(rows)
      .then(({ error }) => {
        if (error) console.warn("Supabase docs sync error:", error.message);
      });
  }, 650);
}

export function subscribeSupabaseChanges(onRemoteChange: () => void): () => void {
  if (!supabase) return () => {};
  let timer: number | null = null;
  const trigger = () => {
    if (typeof window === "undefined") return;
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(onRemoteChange, 250);
  };

  const channel = supabase
    .channel("nuvio-live-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "team_members" }, trigger)
    .on("postgres_changes", { event: "*", schema: "public", table: "projects" }, trigger)
    .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, trigger)
    .on("postgres_changes", { event: "*", schema: "public", table: "task_messages" }, trigger)
    .on("postgres_changes", { event: "*", schema: "public", table: "workspace_state_docs" }, trigger)
    .subscribe();

  return () => {
    if (timer) window.clearTimeout(timer);
    supabase!.removeChannel(channel);
  };
}
