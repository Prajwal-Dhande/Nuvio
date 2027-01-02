"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  FileText,
  Loader2,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { SUGGESTED_AI_PROMPTS } from "@/lib/aiResponder";
import { cn, copyToClipboard } from "@/lib/utils";

const SOURCE_PILL_TONE = {
  blue: "bg-[#1D2D3E] text-[#7FB8E6] border-[#2C4766]",
  emerald: "bg-[#1C3829] text-[#68C492] border-[#28513B]",
  amber: "bg-[#3B2E1E] text-[#E6B162] border-[#59442B]",
  purple: "bg-[#2D243B] text-[#B8A1F8] border-[#433659]",
};

function renderHighlightedCode(code: string) {
  return code.split("\n").map((line, i) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("#") || trimmed.startsWith("//")) {
      return (
        <div key={i} className="text-[#6E7681]">
          {line}
        </div>
      );
    }
    return (
      <div key={i} className="text-[#D4D4D4]">
        {line}
      </div>
    );
  });
}

const FILTER_OPTIONS: ("All sources" | "Docs" | "Meetings" | "Tasks")[] = [
  "All sources",
  "Docs",
  "Meetings",
  "Tasks",
];

export function ChatView() {
  const auth = useWorkspaceStore((s) => s.auth);
  const chatMessages = useWorkspaceStore((s) => s.chatMessages);
  const chatSourceFilter = useWorkspaceStore((s) => s.chatSourceFilter);
  const aiLoading = useWorkspaceStore((s) => s.aiLoading);
  const aiProviderLabel = useWorkspaceStore((s) => s.aiProviderLabel);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const libraryItems = useWorkspaceStore((s) => s.libraryItems);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const transcript = useWorkspaceStore((s) => s.transcript);
  const discussionNotes = useWorkspaceStore((s) => s.discussionNotes);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);

  const setChatSourceFilter = useWorkspaceStore((s) => s.setChatSourceFilter);
  const sendChatMessage = useWorkspaceStore((s) => s.sendChatMessage);
  const clearChatMessages = useWorkspaceStore((s) => s.clearChatMessages);
  const toggleChatReaction = useWorkspaceStore((s) => s.toggleChatReaction);
  const regenerateLastReply = useWorkspaceStore((s) => s.regenerateLastReply);
  const setView = useWorkspaceStore((s) => s.setView);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showContext, setShowContext] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length, aiLoading]);

  const isAdmin = auth.role === "admin";
  const visibleTaskCount = isAdmin
    ? platformTasks.length
    : platformTasks.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (m) => m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
        )
      ).length;
  const activeLibCount = libraryItems.filter((i) => !i.archived).length;
  const chatMsgCount = platformTasks.reduce(
    (sum, t) => sum + t.messages.filter((m) => m.kind !== "system").length,
    0
  );

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    sendChatMessage(input);
    setInput("");
  }

  async function handleCopyText(msgId: string, text: string) {
    await copyToClipboard(text);
    setCopiedId(msgId);
    pushToast("Copied to clipboard");
    window.setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="flex h-full flex-col bg-[#191919]">
      {/* Compact top bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-4 py-2 sm:px-10">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D243B] px-2.5 py-0.5 text-[11px] font-medium text-[#A78BFA]">
            <Sparkles className="h-3 w-3" />
            {aiProviderLabel ?? "Live Workspace AI"}
          </span>
          <span className="hidden text-[11px] text-[#6E6E6E] sm:inline">
            Grounded in {visibleTaskCount} task(s) • {activeLibCount} library item(s) • {calendarEvents.length} event(s)
          </span>
        </div>

        {chatMessages.length > 0 && (
          <button
            type="button"
            onClick={clearChatMessages}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11px] font-medium text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
          >
            <RotateCcw className="h-3 w-3" />
            New chat
          </button>
        )}
      </div>

      {/* Scrollable conversation */}
      <div className="flex-1 overflow-y-auto ws-scroll px-4 py-5 sm:px-10 sm:py-6">
        <div className="mx-auto max-w-[780px] space-y-6">
          {chatMessages.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center sm:py-14">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#433659] bg-[#2D243B] text-[#A78BFA]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-[22px] font-bold tracking-tight text-[#EBEBEB] sm:text-[26px]">
                Ask Nuvio AI
              </h1>
              <p className="mt-1.5 max-w-[440px] text-[13px] leading-relaxed text-[#9B9A97]">
                Ask questions across your real tasks, group chats, Library database, calendar, meetings, habits, and focus timer.
              </p>

              <div className="mt-6 grid w-full max-w-[600px] grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTED_AI_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendChatMessage(q)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#202020] px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#EBEBEB] transition-colors hover:border-[#2383E2]/40 hover:bg-[#242424]"
                  >
                    <span className="truncate">{q}</span>
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            chatMessages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex items-start justify-end gap-2.5">
                  <div className="max-w-[85%] rounded-xl border border-white/[0.08] bg-[#262626] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#EBEBEB] break-words sm:max-w-[78%] sm:px-4">
                    {msg.content}
                  </div>
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3A3A3A] text-[#EBEBEB]">
                    <User className="h-3.5 w-3.5" />
                  </span>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#A78BFA]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-3.5">
                    <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-[#EBEBEB] break-words">
                      {msg.content}
                    </p>

                    {/* Clickable source pills */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        {msg.sources.map((src) => (
                          <button
                            key={src.id}
                            type="button"
                            onClick={() => setView(src.targetView, src.targetPageId)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85 sm:text-[11.5px]",
                              SOURCE_PILL_TONE[src.color]
                            )}
                          >
                            <FileText className="h-3 w-3" />
                            {src.title}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Structured sections */}
                    {msg.sections?.map((sec) => (
                      <div key={sec.heading} className="space-y-2">
                        <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-[#EBEBEB]">
                          {sec.icon === "alert" && (
                            <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06C65]" />
                          )}
                          {sec.icon === "check" && (
                            <CheckSquare className="h-4 w-4 shrink-0 text-[#4DAB78]" />
                          )}
                          {sec.icon === "sparkles" && (
                            <Sparkles className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                          )}
                          {sec.heading}
                        </h3>
                        <ul className="list-disc space-y-1.5 pl-4 text-[12.5px] leading-relaxed text-[#D0CFCB] sm:text-[13px]">
                          {sec.bullets.map((b, i) => (
                            <li key={i} className="break-words">
                              {b.boldPrefix && (
                                <span className="font-semibold text-[#EBEBEB]">
                                  {b.boldPrefix}{" "}
                                </span>
                              )}
                              <span>{b.text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {/* Code block */}
                    {msg.codeBlock && (
                      <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#1E1E1E]">
                        <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#262626] px-3.5 py-2 text-[11.5px] text-[#9B9A97]">
                          <span>{msg.codeBlock.filename}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(msg.id, msg.codeBlock!.code)
                            }
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#9B9A97] hover:bg-[#333333] hover:text-[#EBEBEB]"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-[#4DAB78]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-3.5 font-mono text-[11.5px] leading-6">
                          {renderHighlightedCode(msg.codeBlock.code)}
                        </pre>
                      </div>
                    )}

                    {/* Feedback action bar */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] text-[#6E6E6E]">
                      <button
                        type="button"
                        onClick={() => toggleChatReaction(msg.id, "up")}
                        aria-label="Helpful"
                        className={cn(
                          "rounded p-1 hover:bg-[#242424] hover:text-[#EBEBEB]",
                          msg.reaction === "up" && "text-[#4DAB78]"
                        )}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleChatReaction(msg.id, "down")}
                        aria-label="Not helpful"
                        className={cn(
                          "rounded p-1 hover:bg-[#242424] hover:text-[#EBEBEB]",
                          msg.reaction === "down" && "text-[#E06C65]"
                        )}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={regenerateLastReply}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[#242424] hover:text-[#EBEBEB]"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const summaryText = [
                            msg.content,
                            ...(msg.sections ?? []).flatMap((sec) => [
                              `\n${sec.heading}:`,
                              ...sec.bullets.map(
                                (b) => `- ${b.boldPrefix ? `${b.boldPrefix} ` : ""}${b.text}`
                              ),
                            ]),
                          ].join("\n");
                          void handleCopyText(`txt-${msg.id}`, summaryText);
                        }}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[#242424] hover:text-[#EBEBEB]"
                      >
                        {copiedId === `txt-${msg.id}` ? (
                          <>
                            <Check className="h-3 w-3 text-[#4DAB78]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                      <span className="text-[10.5px]">{msg.createdAt}</span>
                    </div>
                  </div>
                </div>
              )
            )
          )}

          {aiLoading && (
            <div className="flex items-center gap-2 text-[12px] text-[#9B9A97]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A78BFA]" />
              <span>Checking connected AI model...</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Bottom elevated prompt bar */}
      <div className="shrink-0 px-3.5 pb-3 pt-1.5 sm:px-10 sm:pb-5 sm:pt-2">
        <div className="relative mx-auto max-w-[780px]">
          {showContext && (
            <div className="mb-2 rounded-xl border border-white/10 bg-[#242424] p-3 text-[12px] shadow-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-[#EBEBEB]">
                  Live Workspace Context Connected
                </span>
                <button
                  type="button"
                  onClick={() => setShowContext(false)}
                  aria-label="Close context info"
                  className="text-[#9B9A97] hover:text-[#EBEBEB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11.5px] text-[#9B9A97] sm:grid-cols-3">
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Tasks: <strong className="text-[#EBEBEB]">{visibleTaskCount}</strong>
                </div>
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Personal: <strong className="text-[#EBEBEB]">{homeTasks.length}</strong>
                </div>
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Chat msgs: <strong className="text-[#EBEBEB]">{chatMsgCount}</strong>
                </div>
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Library: <strong className="text-[#EBEBEB]">{activeLibCount}</strong>
                </div>
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Events: <strong className="text-[#EBEBEB]">{calendarEvents.length}</strong>
                </div>
                <div className="rounded-md bg-[#191919] px-2.5 py-1.5">
                  Notes/Lines:{" "}
                  <strong className="text-[#EBEBEB]">
                    {discussionNotes.length + transcript.length}
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-white/10 bg-[#242424] p-2.5 shadow-lg">
            <div className="mb-2 flex items-center gap-1 overflow-x-auto px-0.5 pb-0.5">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setChatSourceFilter(opt)}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                    chatSourceFilter === opt
                      ? "bg-[#353535] text-[#EBEBEB]"
                      : "text-[#9B9A97] hover:bg-[#2E2E2E] hover:text-[#EBEBEB]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2 px-0.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your tasks, chats, library..."
                className="h-9 flex-1 bg-transparent text-[13px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowContext((v) => !v)}
                aria-label="Inspect connected workspace context"
                title="View live workspace context"
                className={cn(
                  "rounded p-1.5 transition-colors",
                  showContext
                    ? "bg-[#1D2D3E] text-[#529CCA]"
                    : "text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                )}
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <span className="hidden rounded bg-[#2E2E2E] px-1.5 py-0.5 text-[10.5px] text-[#9B9A97] sm:inline">
                Ctrl+J
              </span>
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2383E2] text-white transition-colors hover:bg-[#1B72C7] touch-manipulation"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
