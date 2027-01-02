"use client";

import { useMemo } from "react";
import { Award, X } from "lucide-react";
import { PlatformTask, TeamMember } from "@/store/types";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface MemberScorecardProps {
  members: TeamMember[];
  tasks: PlatformTask[];
  selectedMember: string | null;
  onSelectMember: (name: string | null) => void;
}

function isOverdue(task: PlatformTask): boolean {
  if (task.status === "Done") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(task.dueDate.trim());
  if (!match) return false;
  const due = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59);
  return due.getTime() < Date.now();
}

export function MemberScorecard({
  members,
  tasks,
  selectedMember,
  onSelectMember,
}: MemberScorecardProps) {
  const rows = useMemo(() => {
    return members.map((member) => {
      const assigned = tasks.filter((t) =>
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (a) => a.name.trim().toLowerCase() === member.name.trim().toLowerCase()
        )
      );
      const total = assigned.length;
      const inProgress = assigned.filter((t) => t.status === "In Progress").length;
      const doubt = assigned.filter((t) => t.status === "Doubt").length;
      const stuck = assigned.filter((t) => t.status === "Stuck").length;
      const done = assigned.filter((t) => t.status === "Done").length;
      const overdue = assigned.filter(isOverdue).length;
      const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

      return {
        member,
        total,
        inProgress,
        doubt,
        stuck,
        done,
        overdue,
        completionPct,
      };
    });
  }, [members, tasks]);

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#EBEBEB]">
            <Award className="h-4 w-4 text-[#529CCA]" />
            Member Performance Scorecard
          </h2>
          <p className="text-[11.5px] text-[#9B9A97]">
            Click any member to filter the Task Status Tracker to their assigned tasks.
          </p>
        </div>

        {selectedMember && (
          <button
            type="button"
            onClick={() => onSelectMember(null)}
            className="inline-flex items-center gap-1 rounded-full border border-[#2383E2]/50 bg-[#1D2D3E] px-2.5 py-1 text-[11px] font-medium text-[#529CCA] hover:bg-[#24394E] transition-colors"
          >
            Filtering: {selectedMember}
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/[0.08] py-6 text-center text-[12px] text-[#6E6E6E]">
          Add team members below to track individual performance.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => {
            const active =
              selectedMember !== null &&
              selectedMember.toLowerCase() === r.member.name.toLowerCase();

            return (
              <button
                key={r.member.name}
                type="button"
                onClick={() => onSelectMember(active ? null : r.member.name)}
                className={cn(
                  "flex flex-col gap-3 rounded-lg border p-3.5 text-left transition-colors",
                  active
                    ? "border-[#2383E2] bg-[#1D2D3E]"
                    : "border-white/[0.06] bg-[#191919] hover:border-white/15 hover:bg-[#242424]"
                )}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar
                      initials={r.member.initials}
                      color={r.member.color}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#EBEBEB]">
                        {r.member.name}
                      </p>
                      <p className="truncate text-[11px] text-[#6E6E6E]">
                        {r.member.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                      r.completionPct === 100 && r.total > 0
                        ? "bg-[#1C3829] text-[#4DAB78]"
                        : "bg-[#2A2A2A] text-[#EBEBEB]"
                    )}
                  >
                    {r.completionPct}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      r.completionPct === 100 && r.total > 0
                        ? "bg-[#4DAB78]"
                        : "bg-[#2383E2]"
                    )}
                    style={{ width: `${r.completionPct}%` }}
                  />
                </div>

                {/* 3x2 Breakdown counters */}
                <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                  <div className="rounded-md bg-[#2B2B2B] px-1.5 py-1.5">
                    <p className="text-[10px] font-medium text-[#9B9A97]">Assigned</p>
                    <p className="text-[13.5px] font-bold text-[#EBEBEB]">{r.total}</p>
                  </div>
                  <div className="rounded-md bg-[#1D2D3E] px-1.5 py-1.5">
                    <p className="text-[10px] font-medium text-[#529CCA]">In Prog</p>
                    <p className="text-[13.5px] font-bold text-[#529CCA]">{r.inProgress}</p>
                  </div>
                  <div className="rounded-md bg-[#2D243B] px-1.5 py-1.5">
                    <p className="text-[10px] font-medium text-[#A78BFA]">Doubt</p>
                    <p className="text-[13.5px] font-bold text-[#A78BFA]">{r.doubt}</p>
                  </div>
                  <div className="rounded-md bg-[#3D2222] px-1.5 py-1.5">
                    <p className="text-[10px] font-medium text-[#E06C65]">Stuck</p>
                    <p className="text-[13.5px] font-bold text-[#E06C65]">{r.stuck}</p>
                  </div>
                  <div className="rounded-md bg-[#1C3829] px-1.5 py-1.5">
                    <p className="text-[10px] font-medium text-[#4DAB78]">Done</p>
                    <p className="text-[13.5px] font-bold text-[#4DAB78]">{r.done}</p>
                  </div>
                  <div
                    className={cn(
                      "rounded-md px-1.5 py-1.5",
                      r.overdue > 0 ? "bg-[#3B2E1E]" : "bg-[#2B2B2B]"
                    )}
                  >
                    <p
                      className={cn(
                        "text-[10px] font-medium",
                        r.overdue > 0 ? "text-[#D99B43]" : "text-[#9B9A97]"
                      )}
                    >
                      Overdue
                    </p>
                    <p
                      className={cn(
                        "text-[13.5px] font-bold",
                        r.overdue > 0 ? "text-[#D99B43]" : "text-[#9B9A97]"
                      )}
                    >
                      {r.overdue}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
