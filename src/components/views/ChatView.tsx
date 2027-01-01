"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  FileText,
  Paperclip,
  RefreshCw,
  Send,
  Share,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn, copyToClipboard } from "@/lib/utils";

const SOURCE_PILL_TONE = {
  blue: "bg-[#1D2D3E] text-[#7FB8E6] border-[#2C4766]",
  emerald: "bg-[#1C3829] text-[#68C492] border-[#28513B]",
  amber: "bg-[#3B2E1E] text-[#E6B162] border-[#59442B]",
  purple: "bg-[#2D243B] text-[#B8A1F8] border-[#433659]",
};

function renderHighlightedPython(code: string) {
  return code.split("\n").map((line, i) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("#")) {
      return (
        <div key={i} className="text-[#6E7681]">
          {line}
        </div>
      );
    }
    const tokens = line.split(/(\bdef\b|\bfor\b|\bin\b|\bif\b|\band\b|\breturn\b|\bprint\b|'[^']*'|"[^"]*"|\b504\b|\b3\b)/g);
    return (
      <div key={i}>
        {tokens.map((tok, tIdx) => {
          if (/^(def|for|in|if|and|return)$/.test(tok)) {
            return (
              <span key={tIdx} className="text-[#C792EA]">
                {tok}
              </span>
            );
          }
          if (tok === "print") {
            return (
              <span key={tIdx} className="text-[#82AAFF]">
                {tok}
              </span>
            );
          }
          if (/^['"].*['"]$/.test(tok)) {
            return (
              <span key={tIdx} className="text-[#9CCC65]">
                {tok}
              </span>
            );
          }
          if (/^(504|3)$/.test(tok)) {
            return (
              <span key={tIdx} className="text-[#F78C6C]">
                {tok}
              </span>
            );
          }
          return (
            <span key={tIdx} className="text-[#D4D4D4]">
              {tok}
            </span>
          );
        })}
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
  const chatMessages = useWorkspaceStore((s) => s.chatMessages);
  const chatSourceFilter = useWorkspaceStore((s) => s.chatSourceFilter);
  const setChatSourceFilter = useWorkspaceStore((s) => s.setChatSourceFilter);
  const sendChatMessage = useWorkspaceStore((s) => s.sendChatMessage);
  const toggleChatReaction = useWorkspaceStore((s) => s.toggleChatReaction);
  const regenerateLastReply = useWorkspaceStore((s) => s.regenerateLastReply);
  const setView = useWorkspaceStore((s) => s.setView);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages.length]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    sendChatMessage(input);
    setInput("");
  }

  async function handleCopyCode(msgId: string, code: string) {
    await copyToClipboard(code);
    setCopiedId(msgId);
    pushToast("Code snippet copied");
    window.setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="flex h-full flex-col bg-[#191919]">
      {/* Scrollable conversation */}
      <div className="flex-1 overflow-y-auto ws-scroll px-5 sm:px-10 py-6">
        <div className="mx-auto max-w-[780px] space-y-6">
          {chatMessages.map((msg) =>
            msg.role === "user" ? (
              <div key={msg.id} className="flex items-start justify-end gap-2.5">
                <div className="max-w-[78%] rounded-xl border border-white/[0.08] bg-[#262626] px-4 py-2.5 text-[13px] leading-relaxed text-[#EBEBEB]">
                  {msg.content}
                </div>
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3A3A3A] text-[#EBEBEB]">
                  <User className="h-3.5 w-3.5" />
                </span>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#A78BFA]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-4">
                  <p className="text-[13.5px] leading-relaxed text-[#EBEBEB]">
                    {msg.content}
                  </p>

                  {/* Clickable source pills */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {msg.sources.map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setView(src.targetView, src.targetPageId)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition-opacity hover:opacity-85",
                            SOURCE_PILL_TONE[src.color]
                          )}
                        >
                          <FileText className="h-3 w-3" />
                          {src.title}
                        </button>
                      ))}
                      {msg.extraSourceCount && (
                        <span className="text-[11px] text-[#6E6E6E]">
                          +{msg.extraSourceCount} sources
                        </span>
                      )}
                    </div>
                  )}

                  {/* Structured sections */}
                  {msg.sections?.map((sec) => (
                    <div key={sec.heading} className="space-y-2">
                      <h3 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
                        {sec.icon === "alert" && (
                          <AlertTriangle className="h-4 w-4 text-[#E06C65]" />
                        )}
                        {sec.icon === "check" && (
                          <CheckSquare className="h-4 w-4 text-[#4DAB78]" />
                        )}
                        {sec.icon === "sparkles" && (
                          <Sparkles className="h-4 w-4 text-[#A78BFA]" />
                        )}
                        {sec.heading}
                      </h3>
                      <ul className="space-y-1.5 pl-4 text-[13px] leading-relaxed text-[#D0CFCB] list-disc">
                        {sec.bullets.map((b, i) => (
                          <li key={i}>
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
                            handleCopyCode(msg.id, msg.codeBlock!.code)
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
                        {renderHighlightedPython(msg.codeBlock.code)}
                      </pre>
                    </div>
                  )}

                  {/* Feedback action bar */}
                  <div className="flex items-center gap-3 pt-1 text-[11.5px] text-[#6E6E6E]">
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
                      Regenerate
                    </button>
                    <button
                      type="button"
                      onClick={() => pushToast("Chat summary link copied")}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[#242424] hover:text-[#EBEBEB]"
                    >
                      <Share className="h-3 w-3" />
                      Share
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Bottom elevated prompt bar */}
      <div className="shrink-0 px-5 sm:px-10 pb-5 pt-2">
        <div className="mx-auto max-w-[780px] rounded-xl border border-white/10 bg-[#242424] p-2.5 shadow-lg">
          <div className="mb-2 flex flex-wrap items-center gap-1.5 px-1">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setChatSourceFilter(opt)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  chatSourceFilter === opt
                    ? "bg-[#353535] text-[#EBEBEB]"
                    : "text-[#9B9A97] hover:bg-[#2E2E2E] hover:text-[#EBEBEB]"
                )}
              >
                {opt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 px-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything across your workspace..."
              className="h-8 flex-1 bg-transparent text-[13px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
            />
            <button
              type="button"
              onClick={() => pushToast("Context attached from active workspace")}
              aria-label="Attach workspace file"
              className="rounded p-1.5 text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline rounded bg-[#2E2E2E] px-1.5 py-0.5 text-[10.5px] text-[#9B9A97]">
              Ctrl+J
            </span>
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2383E2] text-white hover:bg-[#1B72C7] transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
