"use client";

import { useState } from "react";
import {
  AlignLeft,
  Columns3,
  MessageSquare,
  Pin,
  Rocket,
  Send,
  Table2,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { Checkbox } from "@/components/ui/Checkbox";
import { PriorityPill } from "@/components/ui/PriorityPill";
import { SemanticTag } from "@/components/ui/StatusPill";
import { Avatar } from "@/components/ui/Avatar";
import { SharePopover } from "@/components/shell/SharePopover";
import { cn } from "@/lib/utils";

export function SharedView() {
  const milestones = useWorkspaceStore((s) => s.sharedMilestones);
  const trackingItems = useWorkspaceStore((s) => s.crossFunctionalItems);
  const comments = useWorkspaceStore((s) => s.threadComments);
  const toggleMilestone = useWorkspaceStore((s) => s.toggleSharedMilestone);
  const cycleCrossStatus = useWorkspaceStore((s) => s.cycleCrossFunctionalStatus);
  const toggleReaction = useWorkspaceStore((s) => s.toggleCommentReaction);
  const addReply = useWorkspaceStore((s) => s.addThreadReply);
  const sharePopoverOpen = useWorkspaceStore((s) => s.sharePopoverOpen);

  const [dbView, setDbView] = useState<"table" | "board" | "timeline">("table");
  const [replyText, setReplyText] = useState("");
  const [threadHighlighted, setThreadHighlighted] = useState(true);

  function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim()) return;
    addReply(replyText);
    setReplyText("");
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-6 sm:px-10 py-8 pb-20">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-6 xl:grid-cols-[1fr_320px] items-start">
        {/* Left: Collaborative document */}
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <Rocket className="mt-1.5 h-9 w-9 shrink-0 text-[#E06C65]" />
            <div>
              <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] leading-tight text-[#EBEBEB]">
                Q4 Product Launch &amp; Team Collaboration
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-[#9B9A97]">
                Shared workspace for cross-functional sprint planning, design handover, and marketing launch milestones.
              </p>
            </div>
          </div>

          {/* Notice callout */}
          <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-white/[0.08] bg-[#242424] px-4 py-3 text-[12.5px] text-[#C8C7C4]">
            <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E06C65]" />
            <span>
              <strong className="font-semibold text-[#EBEBEB]">Notice:</strong> Sprint alignment and design reviews are updated every Tuesday. Leave feedback or comment directly on blocks.
            </span>
          </div>

          {/* Milestones Checklist */}
          <section className="mt-7">
            <h2 className="text-[17px] font-bold tracking-tight text-[#EBEBEB]">
              Launch Milestones &amp; Deliverables
            </h2>

            <div className="mt-3.5 space-y-2.5">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-center gap-2.5">
                  <Checkbox
                    checked={m.completed}
                    onChange={() => toggleMilestone(m.id)}
                    ariaLabel={m.text}
                  />
                  {m.highlighted ? (
                    <button
                      type="button"
                      onClick={() => setThreadHighlighted(true)}
                      className="inline-flex flex-wrap items-center gap-1.5 text-left"
                    >
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[13px] transition-colors",
                          m.completed
                            ? "line-through text-[#9B9A97] bg-[#3A3118]/50"
                            : "bg-[#4A3D18]/80 text-[#F3DFA2] border-b border-[#D99B43]/60"
                        )}
                      >
                        {m.text}
                      </span>
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#D99B43]" />
                    </button>
                  ) : (
                    <span
                      className={cn(
                        "text-[13px]",
                        m.completed ? "text-[#9B9A97] line-through" : "text-[#EBEBEB]"
                      )}
                    >
                      {m.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Embedded Cross-Functional Tracking Database */}
          <section className="mt-8">
            <h2 className="text-[17px] font-bold tracking-tight text-[#EBEBEB]">
              Cross-Functional Tracking
            </h2>

            <div className="mt-3 flex items-center gap-4 border-b border-white/[0.08] text-[12px]">
              {[
                { id: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
                { id: "board", label: "Board", icon: <Columns3 className="h-3.5 w-3.5" /> },
                { id: "timeline", label: "Timeline", icon: <AlignLeft className="h-3.5 w-3.5" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDbView(t.id as typeof dbView)}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 pb-2 -mb-px transition-colors",
                    dbView === t.id
                      ? "border-[#EBEBEB] font-medium text-[#EBEBEB]"
                      : "border-transparent text-[#9B9A97] hover:text-[#EBEBEB]"
                  )}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>

            {dbView === "table" && (
              <div className="mt-2 overflow-x-auto rounded-lg border border-white/[0.08]">
                <table className="w-full min-w-[520px] border-collapse text-left text-[12.5px]">
                  <thead className="border-b border-white/[0.08] bg-[#202020] text-[11.5px] font-medium text-[#9B9A97]">
                    <tr>
                      <th className="py-2 px-3 w-[42%]">Task name</th>
                      <th className="py-2 px-3">Team</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] bg-[#191919]">
                    {trackingItems.map((row) => (
                      <tr key={row.id} className="hover:bg-[#222222]">
                        <td className="py-2.5 px-3 font-medium text-[#EBEBEB]">
                          {row.task}
                        </td>
                        <td className="py-2.5 px-3">
                          <SemanticTag label={row.team} />
                        </td>
                        <td className="py-2.5 px-3">
                          <SemanticTag
                            label={row.status}
                            onClick={() => cycleCrossStatus(row.id)}
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <PriorityPill priority={row.priority} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {dbView === "board" && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(["Planned", "In Progress", "In Review", "Completed"] as const).map(
                  (col) => (
                    <div
                      key={col}
                      className="rounded-lg border border-white/[0.06] bg-[#202020] p-2.5"
                    >
                      <SemanticTag label={col} />
                      <div className="mt-2.5 space-y-2">
                        {trackingItems
                          .filter((r) => r.status === col)
                          .map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => cycleCrossStatus(r.id)}
                              className="block w-full rounded-md border border-white/[0.08] bg-[#242424] p-2.5 text-left hover:bg-[#2A2A2A]"
                            >
                              <p className="text-[12px] font-medium text-[#EBEBEB]">
                                {r.task}
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <SemanticTag label={r.team} />
                                <PriorityPill priority={r.priority} />
                              </div>
                            </button>
                          ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {dbView === "timeline" && (
              <div className="mt-3 overflow-hidden rounded-lg border border-white/[0.08] bg-[#202020] p-3">
                <div className="grid grid-cols-[180px_repeat(4,1fr)] gap-2 pb-2 text-[11px] font-medium text-[#9B9A97] border-b border-white/[0.06]">
                  <span>Deliverable</span>
                  <span className="text-center">Week 1</span>
                  <span className="text-center">Week 2</span>
                  <span className="text-center">Week 3</span>
                  <span className="text-center">Week 4</span>
                </div>
                <div className="mt-2 space-y-2.5">
                  {trackingItems.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-[180px_repeat(4,1fr)] items-center gap-2 text-[12px]"
                    >
                      <span className="truncate text-[#EBEBEB]">{row.task}</span>
                      <div
                        className="relative col-span-4 grid grid-cols-4 h-7 items-center"
                      >
                        <div
                          style={{
                            gridColumnStart: row.startWeek + 1,
                            gridColumnEnd: row.startWeek + 1 + row.spanWeeks,
                          }}
                          className={cn(
                            "h-6 rounded px-2 flex items-center text-[10.5px] font-medium truncate",
                            row.status === "Completed"
                              ? "bg-[#1C3829] text-[#4DAB78]"
                              : row.status === "In Progress"
                              ? "bg-[#1D2D3E] text-[#529CCA]"
                              : row.status === "In Review"
                              ? "bg-[#3B2E1E] text-[#D99B43]"
                              : "bg-[#2D243B] text-[#A78BFA]"
                          )}
                        >
                          {row.team} • {row.timelineLabel}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right rail: inline Share preview card (only on xl when header popover isn't open) + Comment Thread card */}
        <aside className="space-y-4">
          {!sharePopoverOpen && (
            <div className="hidden xl:block">
              <SharePopover inlineOpen />
            </div>
          )}

          {/* Comment Thread Card */}
          <div
            className={cn(
              "rounded-xl border bg-[#242424] p-3.5 shadow-xl transition-colors",
              threadHighlighted ? "border-[#D99B43]/35" : "border-white/10"
            )}
          >
            <div className="mb-3 flex items-center gap-2 border-b border-white/[0.06] pb-2.5 text-[11.5px] text-[#9B9A97]">
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#9B9A97]" />
              <span className="truncate font-medium text-[#EBEBEB]">
                Comment on &ldquo;Complete API integration...&rdquo;
              </span>
            </div>

            <div className="space-y-3.5 max-h-[260px] overflow-y-auto ws-scroll pr-1">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <Avatar initials={c.initials} color={c.avatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11.5px]">
                      <span className="font-semibold text-[#EBEBEB]">{c.author}</span>
                      <span className="text-[10.5px] text-[#6E6E6E]">{c.timeAgo}</span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#D0CFCB]">
                      {c.text}
                    </p>
                    {c.reactions.length > 0 && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        {c.reactions.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            onClick={() => toggleReaction(c.id, r.emoji)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10.5px] transition-colors",
                              r.reacted
                                ? "border-[#2383E2]/50 bg-[#1D2D3E] text-[#EBEBEB]"
                                : "border-white/10 bg-[#2A2A2A] text-[#9B9A97] hover:text-[#EBEBEB]"
                            )}
                          >
                            <span>{r.emoji}</span>
                            <span>{r.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleReplySubmit}
              className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#1C1C1C] px-2.5 py-1.5"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply..."
                className="flex-1 bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
              <button
                type="submit"
                aria-label="Send reply"
                className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
