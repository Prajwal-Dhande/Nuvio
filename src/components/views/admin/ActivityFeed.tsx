"use client";

import { useMemo, useState } from "react";
import { Activity, MessageSquare, RefreshCw, AlertTriangle } from "lucide-react";
import { PlatformTask } from "@/store/types";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface ActivityFeedProps {
  tasks: PlatformTask[];
  onOpenChat: (taskId: string) => void;
}

type FeedFilter = "all" | "status" | "chat" | "attention";

interface FeedEvent {
  id: string;
  taskId: string;
  taskTitle: string;
  author: string;
  initials: string;
  color: string;
  text: string;
  time: string;
  kind: "status" | "chat" | "attention";
  isAdminPost?: boolean;
  seq: number;
}

export function ActivityFeed({ tasks, onOpenChat }: ActivityFeedProps) {
  const [filter, setFilter] = useState<FeedFilter>("all");

  const events = useMemo<FeedEvent[]>(() => {
    const out: FeedEvent[] = [];
    let seq = 0;

    for (const task of tasks) {
      for (const msg of task.messages) {
        const lower = msg.text.toLowerCase();
        const isAttention =
          Boolean(msg.flagged) ||
          lower.includes("→ stuck") ||
          lower.includes("→ doubt") ||
          lower.includes("admin check-in");
        const isStatus = msg.kind === "system";

        out.push({
          id: msg.id,
          taskId: task.id,
          taskTitle: task.title,
          author: msg.author,
          initials: msg.initials,
          color: msg.color,
          text: msg.text,
          time: msg.time || "Recent",
          kind: isAttention ? "attention" : isStatus ? "status" : "chat",
          isAdminPost: msg.isAdminPost,
          seq: seq++,
        });
      }
    }

    // Show latest appended events first (Supabase messages arrive ordered created_at asc)
    return out.reverse();
  }, [tasks]);

  const filtered = useMemo(() => {
    if (filter === "all") return events;
    return events.filter((e) => e.kind === filter);
  }, [events, filter]);

  const attentionCount = events.filter((e) => e.kind === "attention").length;

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
            <Activity className="h-4 w-4 text-[#4DAB78]" />
            Live Activity &amp; Audit Feed
          </h2>
          <p className="text-[11.5px] text-[#9B9A97]">
            Real-time stream of task assignments, status changes, nudges, and member replies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#191919] p-0.5 text-[11px]">
          {(
            [
              { id: "all", label: `All (${events.length})` },
              { id: "attention", label: `Attention (${attentionCount})` },
              { id: "status", label: "Status" },
              { id: "chat", label: "Chats" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap",
                filter === tab.id
                  ? "bg-[#2F2F2F] text-[#EBEBEB]"
                  : "text-[#9B9A97] hover:text-[#EBEBEB]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/[0.08] py-8 text-center text-[12px] text-[#6E6E6E]">
          {events.length === 0
            ? "No activity yet — assign a task or post in a group chat to start the feed."
            : `No ${filter} events yet.`}
        </p>
      ) : (
        <div className="max-h-[280px] divide-y divide-white/[0.05] overflow-y-auto ws-scroll rounded-lg border border-white/[0.06] bg-[#191919]">
          {filtered.slice(0, 30).map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => onOpenChat(ev.taskId)}
              className={cn(
                "flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[#242424]",
                ev.kind === "attention" && "bg-[#3D2222]/40"
              )}
            >
              <div className="mt-0.5 shrink-0">
                {ev.kind === "attention" ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3D2222] text-[#E06C65]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </span>
                ) : ev.kind === "status" ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D2D3E] text-[#529CCA]">
                    <RefreshCw className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <Avatar initials={ev.initials} color={ev.color} size="sm" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#EBEBEB]">{ev.author}</span>
                    {ev.isAdminPost && (
                      <span className="rounded bg-[#2383E2] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        ADMIN
                      </span>
                    )}
                    <span className="rounded bg-[#2A2A2A] px-1.5 py-0.5 text-[10px] text-[#9B9A97]">
                      {ev.taskTitle}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10.5px] text-[#6E6E6E] tabular-nums">
                    {ev.time}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[#C8C7C4]">
                  {ev.text}
                </p>
              </div>

              <MessageSquare className="mt-1 hidden h-3.5 w-3.5 shrink-0 text-[#6E6E6E] sm:block" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
