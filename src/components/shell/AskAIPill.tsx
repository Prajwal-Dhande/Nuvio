"use client";

import { useState } from "react";
import { ArrowUpRight, Send, Sparkles, X } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";

export function AskAIPill() {
  const activeView = useWorkspaceStore((s) => s.activeView);
  const auth = useWorkspaceStore((s) => s.auth);
  const aiDrawerOpen = useWorkspaceStore((s) => s.aiDrawerOpen);
  const setAIDrawerOpen = useWorkspaceStore((s) => s.setAIDrawerOpen);
  const setView = useWorkspaceStore((s) => s.setView);
  const sendChatMessage = useWorkspaceStore((s) => s.sendChatMessage);
  const chatMessages = useWorkspaceStore((s) => s.chatMessages);
  const userPlan = useWorkspaceStore((s) => s.userPlan);

  const [prompt, setPrompt] = useState("");

  // Show the floating pill cleanly on Member Home, Editor, and Library.
  // Hide on Admin Home so it never overlaps the Task Status Tracker Actions column.
  // On other views Ctrl+J still opens the drawer.
  const isAdminHome =
    auth.role === "admin" && (activeView === "home" || activeView === "admin");
  const showPill =
    !isAdminHome &&
    (activeView === "home" || activeView === "editor" || activeView === "library");

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    sendChatMessage(prompt);
    setPrompt("");
  }

  const latestAssistant = [...chatMessages].reverse().find((m) => m.role === "assistant");

  return (
    <>
      {aiDrawerOpen && (
        <div
          className={`fixed right-3 z-50 w-[350px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-white/10 bg-[#242424] shadow-2xl md:right-5 ${
            userPlan === "free"
              ? "bottom-[168px] md:bottom-[138px]"
              : "bottom-[114px] md:bottom-16"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#EBEBEB]">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
              Ask Nuvio AI
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAIDrawerOpen(false);
                  setView("chat");
                }}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                Full chat
                <ArrowUpRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setAIDrawerOpen(false)}
                aria-label="Close AI drawer"
                className="rounded p-0.5 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-[240px] overflow-y-auto ws-scroll p-3.5 text-[12px] text-[#C8C7C4] space-y-2">
            {latestAssistant ? (
              <>
                <p className="leading-relaxed">{latestAssistant.content}</p>
                {latestAssistant.sections?.[0]?.bullets.slice(0, 2).map((b, i) => (
                  <p key={i} className="text-[11.5px] text-[#9B9A97] leading-snug">
                    <span className="font-medium text-[#EBEBEB]">{b.boldPrefix}</span> {b.text}
                  </p>
                ))}
              </>
            ) : (
              <p className="text-[#9B9A97]">Ask about your tasks, docs, sprint blockers, or meetings.</p>
            )}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-white/[0.08] p-2.5 bg-[#1F1F1F]">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI anything..."
              className="flex-1 bg-transparent px-1.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
            />
            <button
              type="submit"
              aria-label="Send prompt"
              className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2383E2] text-white hover:bg-[#1B72C7]"
            >
              <Send className="h-3 w-3" />
            </button>
          </form>
        </div>
      )}

      {showPill && (
        <button
          type="button"
          onClick={() => setAIDrawerOpen(!aiDrawerOpen)}
          className={`fixed right-3 z-40 flex h-9 items-center gap-2 rounded-full border border-white/10 bg-[#242424] pl-1.5 pr-3 text-[12px] font-medium text-[#EBEBEB] shadow-lg transition-transform hover:bg-[#2F2F2F] touch-manipulation active:scale-95 sm:gap-2.5 sm:pr-3.5 sm:text-[12.5px] md:right-5 ${
            userPlan === "free"
              ? "bottom-[120px] md:bottom-[92px]"
              : "bottom-[68px] md:bottom-4"
          }`}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F5F5F4] text-[#111111]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="hidden sm:inline">Ask Nuvio AI</span>
          <span className="sm:hidden">Nuvio AI</span>
          <span className="hidden sm:inline text-[11px] text-[#6E6E6E] pl-2">Ctrl+J</span>
        </button>
      )}
    </>
  );
}
