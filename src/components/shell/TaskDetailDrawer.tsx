"use client";

import { useRef, useState } from "react";
import {
  ExternalLink,
  Flag,
  Lock,
  MessageCircle,
  Mic,
  Paperclip,
  Play,
  Plus,
  Repeat,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { deleteTaskFile, uploadTaskFile } from "@/lib/supabaseSync";
import {
  PriorityLevel,
  RecurringCadence,
  TaskStatus,
} from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function TaskDetailDrawer() {
  const auth = useWorkspaceStore((s) => s.auth);
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const activeTaskId = useWorkspaceStore((s) => s.activeTaskId);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const setView = useWorkspaceStore((s) => s.setView);
  const toggleTaskAssignee = useWorkspaceStore((s) => s.toggleTaskAssignee);

  const updatePlatformTask = useWorkspaceStore((s) => s.updatePlatformTask);
  const deletePlatformTask = useWorkspaceStore((s) => s.deletePlatformTask);
  const toggleSubtask = useWorkspaceStore((s) => s.toggleSubtask);
  const addSubtask = useWorkspaceStore((s) => s.addSubtask);
  const addTaskAttachment = useWorkspaceStore((s) => s.addTaskAttachment);
  const removeTaskAttachment = useWorkspaceStore((s) => s.removeTaskAttachment);
  const addTaskChatMessage = useWorkspaceStore((s) => s.addTaskChatMessage);
  const toggleFlagMessage = useWorkspaceStore((s) => s.toggleFlagMessage);
  const generateTaskChatSummary = useWorkspaceStore((s) => s.generateTaskChatSummary);
  const sendWhatsAppAlert = useWorkspaceStore((s) => s.sendWhatsAppAlert);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [newSubtask, setNewSubtask] = useState("");
  const [chatText, setChatText] = useState("");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const task = platformTasks.find((t) => t.id === activeTaskId);
  if (!task) return null;

  const doneSubs = task.subtasks.filter((s) => s.completed).length;
  const subPct =
    task.subtasks.length > 0
      ? Math.round((doneSubs / task.subtasks.length) * 100)
      : 0;

  function handleAddSub(e: React.FormEvent) {
    e.preventDefault();
    if (!newSubtask.trim() || !task) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask("");
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !task) return;
    e.target.value = "";
    if (file.size > 10 * 1024 * 1024) {
      pushToast("File exceeds 10 MB upload limit");
      return;
    }
    setUploadingFile(true);
    try {
      const uploaded = await uploadTaskFile(task.id, file, file.name);
      addTaskAttachment(task.id, {
        name: file.name,
        size: formatFileSize(file.size),
        type: file.type || "application/octet-stream",
        url: uploaded?.publicUrl,
        storagePath: uploaded?.storagePath,
      });
      pushToast(
        uploaded
          ? `Uploaded "${file.name}" to Supabase Storage`
          : `Saved "${file.name}" locally (cloud upload unavailable)`
      );
    } finally {
      setUploadingFile(false);
    }
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatText.trim() || !task) return;
    addTaskChatMessage(task.id, {
      author: auth.user.name,
      initials: auth.user.initials,
      color: auth.user.color,
      kind: "text",
      text: chatText.trim(),
      isAdminPost: auth.role === "admin",
    });
    setChatText("");
  }

  async function toggleVoiceRecord() {
    if (!task) return;
    if (userPlan !== "premium") {
      setUpgradeModalOpen(true);
      return;
    }

    if (recording) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setRecording(false);
      const dur = `0:${String(Math.max(1, recSeconds)).padStart(2, "0")}`;
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      } else {
        addTaskChatMessage(task.id, {
          author: auth.user.name,
          initials: auth.user.initials,
          color: auth.user.color,
          kind: "voice",
          text: "Voice note update recorded for assigned members.",
          duration: dur,
          isAdminPost: auth.role === "admin",
        });
      }
      setRecSeconds(0);
      return;
    }

    setRecording(true);
    setRecSeconds(0);
    timerRef.current = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => chunksRef.current.push(ev.data);
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const dur = `0:${String(Math.max(1, recSeconds)).padStart(2, "0")}`;
        stream.getTracks().forEach((tr) => tr.stop());
        const uploaded = await uploadTaskFile(task.id, blob, "voice-note.webm");
        const url = uploaded?.publicUrl ?? URL.createObjectURL(blob);
        addTaskChatMessage(task.id, {
          author: auth.user.name,
          initials: auth.user.initials,
          color: auth.user.color,
          kind: "voice",
          text: uploaded
            ? "Voice note uploaded to Supabase Storage (playable on all devices)."
            : "Recorded voice note (playable audio attached locally).",
          duration: dur,
          audioUrl: url,
          isAdminPost: auth.role === "admin",
        });
      };
      recorderRef.current = mr;
      mr.start();
    } catch {
      // Fallback: simulated demo voice note when mic permission unavailable
      recorderRef.current = null;
      pushToast("Mic unavailable — click Stop to post demo voice note");
    }
  }

  function handleWhatsAppUpdate() {
    if (!task) return;
    if (userPlan !== "premium") {
      setUpgradeModalOpen(true);
      return;
    }
    sendWhatsAppAlert(
      task.assignee.name,
      `Update on "${task.title}": Status ${task.status}, ${doneSubs}/${task.subtasks.length} subtasks complete.`,
      "Manual Dispatch"
    );
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-black/45"
      onClick={() => setActiveTaskId(null)}
    >
      <aside
        className="flex h-full w-full max-w-[460px] flex-col border-l border-white/10 bg-[#202020] text-[#EBEBEB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-4 py-3">
          <span className="text-[12px] font-medium text-[#9B9A97]">
            Task Details &amp; Group Chat
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleWhatsAppUpdate}
              title="Send WhatsApp update"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2 text-[11px] font-medium text-[#4DAB78] hover:bg-[#2F2F2F]"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp
              {userPlan !== "premium" && <Lock className="h-2.5 w-2.5 text-[#D99B43]" />}
            </button>
            <button
              type="button"
              onClick={() => deletePlatformTask(task.id)}
              aria-label="Delete task"
              className="rounded p-1 text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#E06C65]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTaskId(null)}
              aria-label="Close drawer"
              className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto ws-scroll p-4 space-y-5">
          {/* Editable title & description */}
          <div>
            <input
              type="text"
              value={task.title}
              onChange={(e) => updatePlatformTask(task.id, { title: e.target.value })}
              className="w-full bg-transparent text-[20px] font-bold tracking-tight text-[#EBEBEB] outline-none"
            />
            <textarea
              rows={2}
              value={task.description}
              onChange={(e) =>
                updatePlatformTask(task.id, { description: e.target.value })
              }
              className="mt-1.5 w-full resize-none bg-transparent text-[12.5px] leading-relaxed text-[#9B9A97] outline-none"
            />
          </div>

          {/* Properties grid */}
          <div className="space-y-3 rounded-lg border border-white/[0.08] bg-[#191919] p-3 text-[11.5px]">
            <div>
              <span className="mb-1.5 block text-[#6E6E6E]">
                Assigned Team ({(task.assignees?.length ? task.assignees : [task.assignee]).filter((a) => a.role !== "Admin").length} member(s) — share group chat; Admin can oversee)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {teamMembers
                  .filter((m) => m.role !== "Admin")
                  .map((m) => {
                    const assigned = (task.assignees?.length ? task.assignees : [task.assignee]).some(
                      (a) => a.name.trim().toLowerCase() === m.name.trim().toLowerCase()
                    );
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => toggleTaskAssignee(task.id, m)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition-colors",
                          assigned
                            ? "border-[#2383E2] bg-[#1D2D3E] text-[#EBEBEB] font-medium"
                            : "border-white/10 bg-[#242424] text-[#9B9A97] hover:text-[#EBEBEB]"
                        )}
                      >
                        <Avatar initials={m.initials} color={m.color} size="xs" />
                        <span>{m.name}</span>
                        <span className="text-[10px] opacity-70">• {m.role}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-2.5">
              <label className="space-y-1">
                <span className="text-[#6E6E6E]">Status</span>
                <select
                  value={task.status}
                  onChange={(e) =>
                    updatePlatformTask(task.id, { status: e.target.value as TaskStatus })
                  }
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2 text-[#EBEBEB] outline-none"
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Doubt">Doubt</option>
                  <option value="Stuck">Stuck</option>
                  <option value="In Review">In Review</option>
                  <option value="Done">Done</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#6E6E6E]">Priority</span>
                <select
                  value={task.priority}
                  onChange={(e) =>
                    updatePlatformTask(task.id, {
                      priority: e.target.value as PriorityLevel,
                    })
                  }
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2 text-[#EBEBEB] outline-none"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#6E6E6E]">Project</span>
                <select
                  value={task.projectId}
                  onChange={(e) =>
                    updatePlatformTask(task.id, { projectId: e.target.value })
                  }
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2 text-[#EBEBEB] outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[#6E6E6E]">Deadline</span>
                <input
                  type="date"
                  value={task.dueDate}
                  onChange={(e) =>
                    updatePlatformTask(task.id, { dueDate: e.target.value })
                  }
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2 text-[#EBEBEB] outline-none"
                />
              </label>

              <label className="col-span-2 space-y-1">
                <span className="flex items-center gap-1 text-[#6E6E6E]">
                  <Repeat className="h-3 w-3" /> Recurring
                </span>
                <select
                  value={task.recurring}
                  onChange={(e) =>
                    updatePlatformTask(task.id, {
                      recurring: e.target.value as RecurringCadence,
                    })
                  }
                  className="h-8 w-full rounded border border-white/10 bg-[#242424] px-2 text-[#EBEBEB] outline-none"
                >
                  <option value="None">Does not repeat</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </label>
            </div>
          </div>

          {/* Subtasks */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between text-[12px]">
              <h3 className="font-semibold text-[#EBEBEB]">
                Subtasks ({doneSubs}/{task.subtasks.length})
              </h3>
              <span className="text-[#9B9A97]">{subPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
              <div
                className="h-full rounded-full bg-[#2383E2] transition-all"
                style={{ width: `${subPct}%` }}
              />
            </div>

            <div className="space-y-1.5">
              {task.subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center gap-2.5 rounded-md border border-white/[0.06] bg-[#191919] px-2.5 py-2"
                >
                  <Checkbox
                    checked={st.completed}
                    onChange={() => toggleSubtask(task.id, st.id)}
                    ariaLabel={st.title}
                  />
                  <span
                    className={cn(
                      "text-[12.5px]",
                      st.completed ? "line-through text-[#6E6E6E]" : "text-[#EBEBEB]"
                    )}
                  >
                    {st.title}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSub} className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="+ Add subtask..."
                className="h-8 flex-1 rounded-md border border-white/[0.08] bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
              />
              <button
                type="submit"
                className="inline-flex h-8 items-center gap-1 rounded-md bg-[#2F2F2F] px-2.5 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#3A3A3A]"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </form>
          </section>

          {/* File Sharing & Attachments */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-semibold text-[#EBEBEB]">
                Attachments ({task.attachments.length})
              </h3>
              <button
                type="button"
                disabled={uploadingFile}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#1D2D3E] disabled:opacity-60"
              >
                <Paperclip className="h-3 w-3" />
                {uploadingFile ? "Uploading..." : "Attach file"}
              </button>
              <input
                ref={fileRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {task.attachments.length === 0 ? (
              <p className="rounded-md border border-dashed border-white/[0.08] py-3 text-center text-[11.5px] text-[#6E6E6E]">
                No files attached yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {task.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-white/[0.06] bg-[#191919] px-2.5 py-2 text-[11.5px]"
                  >
                    {att.url ? (
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 truncate font-medium text-[#529CCA] hover:underline"
                      >
                        <span className="truncate">📄 {att.name}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="truncate font-medium text-[#EBEBEB]">
                        📄 {att.name}
                      </span>
                    )}
                    <div className="flex shrink-0 items-center gap-2 text-[#6E6E6E]">
                      <span>{att.size}</span>
                      <button
                        type="button"
                        onClick={() => {
                          deleteTaskFile(att.storagePath);
                          removeTaskAttachment(task.id, att.id);
                        }}
                        className="hover:text-[#E06C65]"
                        aria-label="Remove attachment"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Task-Specific Group Chat + Voice Notes + AI Summary */}
          <section className="space-y-2.5 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[12.5px] font-semibold text-[#EBEBEB]">
                Group Chat ({task.messages.length})
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveGroupChatTaskId(task.id);
                    setActiveTaskId(null);
                    setView("group-chats");
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2 py-1 text-[11px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
                >
                  Full Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (userPlan !== "premium") {
                      setUpgradeModalOpen(true);
                      return;
                    }
                    generateTaskChatSummary(task.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2 py-1 text-[11px] font-medium text-[#A78BFA] hover:bg-[#2F2F2F]"
                >
                  <Sparkles className="h-3 w-3" />
                  AI Summary
                  {userPlan !== "premium" && <Lock className="h-2.5 w-2.5 text-[#D99B43]" />}
                </button>
              </div>
            </div>

            {task.aiSummary && (
              <div className="rounded-lg border border-[#343B59] bg-[#1D2030] p-2.5 text-[11.5px] leading-relaxed text-[#D8DDF0]">
                <span className="font-semibold text-[#C8CEFA]">✦ Nuvio AI Summary: </span>
                {task.aiSummary}
              </div>
            )}

            <div className="space-y-2.5">
              {task.messages.length === 0 ? (
                <p className="py-4 text-center text-[11.5px] text-[#6E6E6E]">
                  Start discussing &ldquo;{task.title}&rdquo; with assigned members.
                </p>
              ) : (
                task.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "rounded-lg border bg-[#191919] p-2.5 text-[12px]",
                      m.flagged ? "border-[#E06C65]/40" : "border-white/[0.06]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Avatar initials={m.initials} color={m.color} size="xs" />
                        <span className="font-semibold text-[#EBEBEB]">{m.author}</span>
                        {m.kind !== "system" &&
                          (m.isAdminPost ? (
                            <span className="rounded bg-[#2383E2] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                              ADMIN
                            </span>
                          ) : (
                            <span className="rounded bg-[#2F2F2F] px-1.5 py-0.5 text-[9.5px] font-medium text-[#9B9A97]">
                              {teamMembers.find(
                                (tm) =>
                                  tm.name.trim().toLowerCase() ===
                                  m.author.trim().toLowerCase()
                              )?.role ?? "Team Member"}
                            </span>
                          ))}
                        <span className="text-[10.5px] text-[#6E6E6E]">{m.time}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFlagMessage(task.id, m.id)}
                        title={m.flagged ? "Flagged for Admin Review" : "Flag for Admin Review"}
                        className={cn(
                          "rounded p-0.5 hover:bg-[#2F2F2F]",
                          m.flagged ? "text-[#E06C65]" : "text-[#6E6E6E]"
                        )}
                      >
                        <Flag className="h-3 w-3" />
                      </button>
                    </div>

                    {m.kind === "voice" ? (
                      <div className="mt-2 space-y-1.5">
                        {m.audioUrl ? (
                          <audio controls src={m.audioUrl} className="h-8 w-full" />
                        ) : (
                          <div className="flex items-center gap-2 rounded bg-[#242424] px-2.5 py-1.5">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2383E2] text-white">
                              <Play className="h-2.5 w-2.5" />
                            </span>
                            <div className="h-1.5 flex-1 rounded-full bg-[#3A3A3A]">
                              <div className="h-full w-2/5 rounded-full bg-[#2383E2]" />
                            </div>
                            <span className="font-mono text-[10.5px] text-[#9B9A97]">
                              {m.duration ?? "0:18"}
                            </span>
                          </div>
                        )}
                        <p className="text-[11px] text-[#9B9A97]">
                          Transcript: {m.text}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-1.5 leading-relaxed text-[#D0CFCB]">{m.text}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Sticky chat composer */}
        <form
          onSubmit={handleSendChat}
          className="flex shrink-0 items-center gap-2 border-t border-white/[0.08] bg-[#191919] p-3"
        >
          <input
            type="text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Message assigned members..."
            className="h-9 flex-1 rounded-md border border-white/10 bg-[#242424] px-3 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
          />
          <button
            type="button"
            onClick={toggleVoiceRecord}
            title={
              userPlan === "premium"
                ? recording
                  ? "Stop recording"
                  : "Record voice note"
                : "Voice notes require Premium"
            }
            className={cn(
              "inline-flex h-9 items-center gap-1 rounded-md border px-2.5 text-[11.5px] font-medium transition-colors",
              recording
                ? "border-[#E06C65] bg-[#3D2222] text-[#E06C65]"
                : "border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
            )}
          >
            {recording ? (
              <>
                <Square className="h-3 w-3" />
                {recSeconds}s
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                {userPlan !== "premium" && <Lock className="h-2.5 w-2.5 text-[#D99B43]" />}
              </>
            )}
          </button>
          <button
            type="submit"
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#2383E2] text-white hover:bg-[#1B72C7]"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </aside>
    </div>
  );
}
