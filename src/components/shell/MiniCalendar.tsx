"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function toIsoDate(year: number, monthIdx: number, day: number): string {
  const m = String(monthIdx + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function MiniCalendar() {
  const auth = useWorkspaceStore((s) => s.auth);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const selectedDay = useWorkspaceStore((s) => s.selectedCalendarDay);
  const setSelectedDay = useWorkspaceStore((s) => s.setSelectedCalendarDay);
  const monthOffset = useWorkspaceStore((s) => s.calendarMonthOffset);
  const stepMonth = useWorkspaceStore((s) => s.stepCalendarMonth);

  const now = new Date();
  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

  const viewDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const isAdmin = auth.role === "admin";
  const busyDates = useMemo(() => {
    const set = new Set<string>();
    for (const ev of calendarEvents) {
      if (ev.date) set.add(ev.date);
    }
    for (const t of platformTasks) {
      const visible =
        isAdmin ||
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (m) => m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
        );
      if (visible && t.dueDate) set.add(t.dueDate);
    }
    return set;
  }, [calendarEvents, platformTasks, isAdmin, auth.user.name]);

  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: { day: number; inMonth: boolean; iso: string }[] = [];
  for (let i = firstWeekday - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prev = new Date(year, month - 1, d);
    cells.push({
      day: d,
      inMonth: false,
      iso: toIsoDate(prev.getFullYear(), prev.getMonth(), prev.getDate()),
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true, iso: toIsoDate(year, month, d) });
  }
  const remainder = 7 - (cells.length % 7);
  if (remainder < 7) {
    for (let d = 1; d <= remainder; d++) {
      const next = new Date(year, month + 1, d);
      cells.push({
        day: d,
        inMonth: false,
        iso: toIsoDate(next.getFullYear(), next.getMonth(), next.getDate()),
      });
    }
  }

  return (
    <div className="px-2 pb-2 pt-1.5">
      <div className="mb-2 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => stepMonth(-1)}
          aria-label="Previous month"
          className="rounded p-0.5 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="text-[11.5px] font-medium text-[#EBEBEB]">{monthLabel}</span>
        <button
          type="button"
          onClick={() => stepMonth(1)}
          aria-label="Next month"
          className="rounded p-0.5 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-0.5 text-center tabular-nums">
        {WEEKDAYS.map((w, i) => (
          <span key={`${w}-${i}`} className="pb-0.5 text-[9.5px] font-medium text-[#6E6E6E]">
            {w}
          </span>
        ))}
        {cells.map((cell, idx) => {
          const isToday = cell.iso === todayIso;
          const isSelected = cell.inMonth && cell.day === selectedDay;
          const hasItem = busyDates.has(cell.iso);
          return (
            <button
              key={`${cell.iso}-${idx}`}
              type="button"
              onClick={() => {
                if (cell.inMonth) setSelectedDay(cell.day);
              }}
              className={cn(
                "relative mx-auto flex h-6 w-6 flex-col items-center justify-center rounded-full text-[10px] transition-colors",
                !cell.inMonth && "text-[#525252]",
                cell.inMonth && !isSelected && !isToday && "text-[#C5C4C0] hover:bg-[#2F2F2F]",
                isToday && !isSelected && "ring-1 ring-[#2383E2] font-semibold text-[#529CCA]",
                isSelected && "bg-[#2383E2] font-semibold text-white"
              )}
            >
              <span>{cell.day}</span>
              {hasItem && (
                <span
                  className={cn(
                    "absolute bottom-0.5 h-1 w-1 rounded-full",
                    isSelected ? "bg-white" : "bg-[#4DAB78]"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
