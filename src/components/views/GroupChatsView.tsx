"use client";

import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Flag,
  Lock,
  MessageSquare,
  Mic,
  Play,
  Send,
  Shield,
  Sparkles,
  Square,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export function GroupChatsView() {
  const auth = useWorkspaceStore((s) => s.auth);
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const projects = useWorkspaceStore((s) => s.projects);
  const activeGroupChatTaskId = useWorkspaceStore((s) => s.activeGroupChatTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setView = useWorkspaceStore((s) => s.setView);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
  const setUpgradeModalOpen = useWorkspaceStore((s) => s.setUpgradeModalOpen);

  const addTaskChatMessage = useWorkspaceStore((s) => s.addTaskChatMessage);
  const toggleFlagMessage = useWorkspaceStore((s) => s.toggleFlagMessage);
  const markMessageReviewed = useWorkspaceStore((s) => s.markMessageReviewed);
  const deleteTaskChatMessage = useWorkspaceStore((s) => s.deleteTaskChatMessage);
  const toggleTaskAssignee = useWorkspaceStore((s) => s.toggleTaskAssignee);
  const generateTaskChatSummary = useWorkspaceStore((s) => s.generateTaskChatSummary);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [chatText, setChatText] = useState("");
  const [showMembers, setShowMembers] = useState(false);
  const [mobileShowRoom, setMobileShowRoom] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  const isAdmin = auth.role === "admin";
  const currentUser = auth.user;

  // Visibility rule: Admin sees ALL task group chats; Members see chats where they are assigned
  const visibleTasks = useMemo(() => {
    const normalized = platformTasks.map((t) => ({
      ...t,
      assignees: t.assignees?.length ? t.assignees : [t.assignee],
    }));
    if (isAdmin) return normalized;
    return normalized.filter((t) =>
      t.assignees.some(
        (m) => m.name.trim().toLowerCase() === currentUser.name.trim().toLowerCase()
      )
    );
  }, [platformTasks, isAdmin, currentUser.name]);

  const activeTask =
    visibleTasks.find((t) => t.id === activeGroupChatTaskId) ?? visibleTasks[0];

  const activeProject = projects.find((p) => p.id === activeTask?.projectId);
  const adminMember = teamMembers.find((m) => m.role === "Admin");

  function getChatParticipants(task: (typeof visibleTasks)[number]) {
    const list = [...task.assignees];
    if (
      adminMember &&
      !list.some(
        (m) => m.name.trim().toLowerCase() === adminMember.name.trim().toLowerCase()
      )
    ) {
      list.push(adminMember);
    }
    return list;
  }

  const activeParticipants = activeTask ? getChatParticipants(activeTask) : [];

  function getMemberRole(name: string): string {
    const inTask = activeTask?.assignees?.find(
      (m) => m.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    if (inTask?.role) return inTask.role;
    const inRoster = teamMembers.find(
      (m) => m.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    return inRoster?.role ?? "Team Member";
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!chatText.trim() || !activeTask) return;
    addTaskChatMessage(activeTask.id, {
      author: currentUser.name,
      initials: currentUser.initials,
      color: currentUser.color,
      kind: "text",
      text: chatText.trim(),
      isAdminPost: isAdmin,
    });
    setChatText("");
  }

  function handleVoiceToggle() {
    if (!activeTask) return;
    if (userPlan !== "premium") {
      setUpgradeModalOpen(true);
      return;
    }
    if (recording) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setRecording(false);
      addTaskChatMessage(activeTask.id, {
        author: currentUser.name,
        initials: currentUser.initials,
        color: currentUser.color,
        kind: "voice",
        text: `Voice update from ${currentUser.name} regarding ${activeTask.title}.`,
        duration: `0:${String(Math.max(1, recSeconds)).padStart(2, "0")}`,
        isAdminPost: isAdmin,
      });
      setRecSeconds(0);
      return;
    }
    setRecording(true);
    setRecSeconds(0);
    timerRef.current = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    pushToast("Recording demo voice note — click Stop to send");
  }

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden bg-[#191919] md:grid-cols-[300px_1fr]">
      {/* Left: Group Chats List */}
      <aside
        className={cn(
          "flex flex-col overflow-hidden border-r border-white/[0.08] bg-[#202020]",
          mobileShowRoom && "hidden md:flex"
        )}
      >
        <div className="border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <h1 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
              <MessageSquare className="h-4 w-4 text-[#2383E2]" />
              Task Group Chats
            </h1>
            <span className="rounded-full bg-[#2A2A2A] px-2 py-0.5 text-[10.5px] font-medium text-[#9B9A97]">
              {visibleTasks.length}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#9B9A97]">
            {isAdmin
              ? "Admin Oversight — viewing every team chat"
              : `Assigned to ${auth.user.name}`}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto ws-scroll divide-y divide-white/[0.05]">
          {visibleTasks.length === 0 ? (
            <div className="p-6 text-center text-[12px] text-[#6E6E6E]">
              {isAdmin
                ? "No task group chats yet. Assign a task in Admin & Ops to create one."
                : "No task group chats assigned to you yet."}
            </div>
          ) : (
            visibleTasks.map((t) => {
              const isSelected = activeTask?.id === t.id;
              const isAssigned = t.assignees.some(
                (m) =>
                  m.name.trim().toLowerCase() ===
                  currentUser.name.trim().toLowerCase()
              );
              const participants = getChatParticipants(t);
              const lastMsg = t.messages[t.messages.length - 1];
              const flaggedCount = t.messages.filter((m) => m.flagged).length;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveGroupChatTaskId(t.id);
                    setMobileShowRoom(true);
                  }}
                  className={cn(
                    "block w-full px-3.5 py-3 text-left transition-colors",
                    isSelected ? "bg-[#2F2F2F]" : "hover:bg-[#262626]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold text-[#EBEBEB]">
                      {t.title}
                    </p>
                    {flaggedCount > 0 && (
                      <span className="shrink-0 rounded-full bg-[#3D2222] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#E06C65]">
                        {flaggedCount} flagged
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <AvatarGroup
                      size="xs"
                      members={participants.slice(0, 4).map((m) => ({
                        initials: m.initials,
                        color: m.color,
                        name: `${m.name} (${m.role})`,
                      }))}
                      extraCount={Math.max(0, participants.length - 4)}
                    />
                    <span className="text-[10.5px] text-[#6E6E6E]">
                      {participants.length} in chat
                    </span>
                  </div>

                  <p className="mt-1.5 truncate text-[11.5px] text-[#9B9A97]">
                    {lastMsg
                      ? `${lastMsg.author}: ${lastMsg.text}`
                      : "No messages yet — start chatting"}
                  </p>

                  {isAdmin && !isAssigned && (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-[#1D2D3E] px-1.5 py-0.5 text-[9.5px] font-medium text-[#529CCA]">
                      <Shield className="h-2.5 w-2.5" />
                      Admin Oversight
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right: Active Group Chat Room */}
      <div
        className={cn(
          "flex flex-col overflow-hidden bg-[#191919]",
          !mobileShowRoom && "hidden md:flex"
        )}
      >
        {!activeTask ? (
          <div className="flex flex-1 items-center justify-center p-6 text-center text-[13px] text-[#6E6E6E]">
            Select a task group chat to start collaborating.
          </div>
        ) : (
          <>
            {/* Room header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileShowRoom(false)}
                    className="rounded border border-white/10 px-2 py-0.5 text-[11px] text-[#9B9A97] md:hidden"
                  >
                    ← Back
                  </button>
                  <h2 className="truncate text-[15px] font-bold text-[#EBEBEB]">
                    {activeTask.title}
                  </h2>
                  {activeProject && (
                    <span className="hidden sm:inline-flex items-center gap-1 rounded bg-[#262626] px-2 py-0.5 text-[10.5px] text-[#9B9A97]">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: activeProject.color }}
                      />
                      {activeProject.name}
                    </span>
                  )}
                </div>

                <div className="mt-1 flex items-center gap-2 text-[11px] text-[#9B9A97]">
                  <Users className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {activeParticipants
                      .map((m) => `${m.name} (${m.role})`)
                      .join(", ")}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowMembers((v) => !v)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
                >
                  <UserPlus className="h-3 w-3" />
                  <span className="hidden sm:inline">Members</span> ({activeParticipants.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (userPlan !== "premium") {
                      setUpgradeModalOpen(true);
                      return;
                    }
                    generateTaskChatSummary(activeTask.id);
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#A78BFA] hover:bg-[#2F2F2F]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span className="hidden sm:inline">AI Summary</span>
                  {userPlan !== "premium" && <Lock className="h-2.5 w-2.5 text-[#D99B43]" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView("tasks");
                    setActiveTaskId(activeTask.id);
                  }}
                  title="Open task details"
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2 text-[11.5px] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Manage Assigned Members bar */}
            {showMembers && (
              <div className="border-b border-white/[0.08] bg-[#202020] px-4 py-3">
                <p className="mb-2 text-[11px] font-medium text-[#9B9A97]">
                  Group chat participants (Admin is always in the chat, not assigned to the task):
                </p>
                <div className="flex flex-wrap gap-2">
                  {adminMember && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2383E2]/60 bg-[#1D2D3E] px-2.5 py-1 text-[11.5px] font-medium text-[#EBEBEB]">
                      <Avatar
                        initials={adminMember.initials}
                        color={adminMember.color}
                        size="xs"
                      />
                      <span>{adminMember.name}</span>
                      <span className="rounded bg-[#2383E2] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                        ADMIN
                      </span>
                    </span>
                  )}
                  {teamMembers
                    .filter((m) => m.role !== "Admin")
                    .map((m) => {
                      const checked = activeTask.assignees.some(
                        (a) =>
                          a.name.trim().toLowerCase() === m.name.trim().toLowerCase()
                      );
                      return (
                        <button
                          key={m.name}
                          type="button"
                          disabled={!isAdmin && !checked}
                          onClick={() => toggleTaskAssignee(activeTask.id, m)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors disabled:opacity-50",
                            checked
                              ? "border-[#2383E2] bg-[#1D2D3E] text-[#EBEBEB] font-medium"
                              : "border-white/10 bg-[#191919] text-[#9B9A97] hover:text-[#EBEBEB]"
                          )}
                        >
                          <Avatar initials={m.initials} color={m.color} size="xs" />
                          <span>{m.name}</span>
                          <span className="text-[10px] opacity-70">
                            • {m.role}
                          </span>
                          <span className="text-[10px] opacity-70">
                            {checked ? "✓" : "+"}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* AI Summary Banner */}
            {activeTask.aiSummary && (
              <div className="mx-4 mt-3 rounded-lg border border-[#343B59] bg-[#1D2030] px-3.5 py-2.5 text-[12px] text-[#D8DDF0]">
                <span className="font-semibold text-[#C8CEFA]">✦ Nuvio AI Summary: </span>
                {activeTask.aiSummary}
              </div>
            )}

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto ws-scroll px-4 py-4 space-y-3">
              {activeTask.messages.length === 0 ? (
                <div className="py-14 text-center text-[13px] text-[#6E6E6E]">
                  No messages yet in this {activeTask.assignees.length}-member group chat. Start the conversation below!
                </div>
              ) : (
                activeTask.messages.map((m) => {
                  if (m.kind === "system") {
                    return (
                      <div key={m.id} className="py-1 text-center">
                        <span className="inline-block rounded-full bg-[#242424] px-3 py-1 text-[11px] text-[#9B9A97]">
                          {m.text}
                        </span>
                      </div>
                    );
                  }

                  const isMine =
                    m.author.trim().toLowerCase() ===
                    currentUser.name.trim().toLowerCase();
                  const authorRole = m.isAdminPost ? "Admin" : getMemberRole(m.author);
                  return (
                    <div
                      key={m.id}
                      className={cn(
                        "flex items-start gap-2.5",
                        isMine && "flex-row-reverse"
                      )}
                    >
                      <Avatar initials={m.initials} color={m.color} size="md" />
                      <div
                        className={cn(
                          "max-w-[88%] sm:max-w-[76%] rounded-xl border px-3 py-2 sm:px-3.5 sm:py-2.5 text-[12.5px] leading-relaxed",
                          m.flagged
                            ? "border-[#E06C65]/50 bg-[#3D2222]/40"
                            : isMine
                            ? "border-[#2383E2]/40 bg-[#1D2D3E]/65"
                            : "border-white/[0.08] bg-[#242424]"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11.5px]">
                            <span className="font-semibold text-[#EBEBEB]">
                              {m.author}
                            </span>
                            {authorRole === "Admin" ? (
                              <span className="rounded bg-[#2383E2] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                                ADMIN
                              </span>
                            ) : (
                              <span className="rounded bg-[#2F2F2F] px-1.5 py-0.5 text-[9.5px] font-medium text-[#9B9A97]">
                                {authorRole}
                              </span>
                            )}
                            <span className="text-[10.5px] text-[#6E6E6E]">
                              {m.time}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {isAdmin && m.flagged && (
                              <button
                                type="button"
                                onClick={() =>
                                  markMessageReviewed(activeTask.id, m.id)
                                }
                                title="Mark resolved"
                                className="inline-flex items-center gap-0.5 rounded bg-[#1C3829] px-1.5 py-0.5 text-[10px] font-medium text-[#4DAB78]"
                              >
                                <CheckCircle2 className="h-2.5 w-2.5" />
                                Resolve
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleFlagMessage(activeTask.id, m.id)}
                              title="Flag for Admin Review"
                              className={cn(
                                "rounded p-0.5 hover:bg-[#2F2F2F]",
                                m.flagged ? "text-[#E06C65]" : "text-[#6E6E6E]"
                              )}
                            >
                              <Flag className="h-3 w-3" />
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() =>
                                  deleteTaskChatMessage(activeTask.id, m.id)
                                }
                                title="Delete message (Admin)"
                                className="rounded p-0.5 text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#E06C65]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {m.kind === "voice" ? (
                          <div className="mt-2 space-y-1.5">
                            {m.audioUrl ? (
                              <audio controls src={m.audioUrl} className="h-8 w-full min-w-[160px] max-w-full" />
                            ) : (
                              <div className="flex items-center gap-2 rounded bg-[#191919]/80 px-2.5 py-1.5">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2383E2] text-white">
                                  <Play className="h-2.5 w-2.5" />
                                </span>
                                <div className="h-1.5 flex-1 rounded-full bg-[#3A3A3A]">
                                  <div className="h-full w-1/2 rounded-full bg-[#2383E2]" />
                                </div>
                                <span className="font-mono text-[10.5px] text-[#9B9A97]">
                                  {m.duration ?? "0:20"}
                                </span>
                              </div>
                            )}
                            <p className="text-[11px] text-[#9B9A97]">
                              Transcript: {m.text}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-1 leading-relaxed text-[#EBEBEB]">
                            {m.text}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer sending as currently signed-in account */}
            <div className="shrink-0 border-t border-white/[0.08] bg-[#202020] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B9A97]">
                <span className="inline-flex items-center gap-1.5">
                  <Avatar
                    initials={currentUser.initials}
                    color={currentUser.color}
                    size="xs"
                  />
                  <span>
                    Posting as{" "}
                    <strong className="font-semibold text-[#EBEBEB]">
                      {currentUser.name}
                    </strong>{" "}
                    ({currentUser.role})
                  </span>
                </span>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 text-[#529CCA]">
                    <Shield className="h-3 w-3" />
                    Admin mode enabled
                  </span>
                )}
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={`Message ${activeParticipants.length} participant(s)...`}
                  className="h-9 flex-1 rounded-md border border-white/10 bg-[#191919] px-3 text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
                />
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={cn(
                    "inline-flex h-9 items-center gap-1 rounded-md border px-2.5 text-[11.5px] font-medium",
                    recording
                      ? "border-[#E06C65] bg-[#3D2222] text-[#E06C65]"
                      : "border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F]"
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
                      {userPlan !== "premium" && (
                        <Lock className="h-2.5 w-2.5 text-[#D99B43]" />
                      )}
                    </>
                  )}
                </button>
                <button
                  type="submit"
                  aria-label="Send group message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#2383E2] text-white hover:bg-[#1B72C7]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
