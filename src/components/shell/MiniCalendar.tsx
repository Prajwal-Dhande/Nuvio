"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

const BASE_YEAR = 2026;
const BASE_MONTH = 2; // March (0-indexed)

export function MiniCalendar() {
  const selectedDay = useWorkspaceStore((s) => s.selectedCalendarDay);
  const setSelectedDay = useWorkspaceStore((s) => s.setSelectedCalendarDay);
  const monthOffset = useWorkspaceStore((s) => s.calendarMonthOffset);
  const stepMonth = useWorkspaceStore((s) => s.stepCalendarMonth);

  const viewDate = new Date(BASE_YEAR, BASE_MONTH + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: { day: number; inMonth: boolean }[] = [];
  for (let i = firstWeekday - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true });
  }
  const remainder = 7 - (cells.length % 7);
  if (remainder < 7) {
    for (let d = 1; d <= remainder; d++) {
      cells.push({ day: d, inMonth: false });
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

      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {WEEKDAYS.map((w, i) => (
          <span key={`${w}-${i}`} className="text-[9.5px] font-medium text-[#6E6E6E] pb-0.5">
            {w}
          </span>
        ))}
        {cells.map((cell, idx) => {
          const isSelected = cell.inMonth && cell.day === selectedDay;
          return (
            <button
              key={`${cell.day}-${idx}`}
              type="button"
              onClick={() => {
                if (cell.inMonth) setSelectedDay(cell.day);
              }}
              className={cn(
                "mx-auto flex h-5 w-5 items-center justify-center rounded-full text-[10px] transition-colors",
                !cell.inMonth && "text-[#525252]",
                cell.inMonth && !isSelected && "text-[#C5C4C0] hover:bg-[#2F2F2F]",
                isSelected && "bg-[#2383E2] font-semibold text-white"
              )}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
