"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  Filter,
  Link2,
  Plus,
  Search,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { CalendarEvent, CalendarViewMode, TaskStatus } from "@/store/types";
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { cn, copyToClipboard, formatShortDate } from "@/lib/utils";

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7:00 AM .. 8:00 PM
const HOUR_HEIGHT = 60;

const EVENT_COLORS: Record<
  CalendarEvent["color"],
  { bg: string; border: string; selectedRing: string; text: string }
> = {
  emerald: {
    bg: "bg-[#193529]/90",
    border: "border-l-[#3FB37F]",
    selectedRing: "ring-1 ring-[#3FB37F]",
    text: "text-[#D7F3E5]",
  },
  purple: {
    bg: "bg-[#2C243E]/90",
    border: "border-l-[#8B71D9]",
    selectedRing: "ring-1 ring-[#A78BFA]",
    text: "text-[#E6DFF8]",
  },
  blue: {
    bg: "bg-[#1B334D]/95",
    border: "border-l-[#2383E2]",
    selectedRing: "ring-1 ring-[#3B9EFF]",
    text: "text-[#DCEEFF]",
  },
  amber: {
    bg: "bg-[#3A2B18]/90",
    border: "border-l-[#D99B43]",
    selectedRing: "ring-1 ring-[#D99B43]",
    text: "text-[#F8E7CE]",
  },
  slate: {
    bg: "bg-[#263240]/90",
    border: "border-l-[#6082A6]",
    selectedRing: "ring-1 ring-[#789EC4]",
    text: "text-[#DCE5EF]",
  },
};

const TASK_PILL: Record<TaskStatus, string> = {
  "To Do": "bg-[#2B2B2B] text-[#9B9A97] border-l-[#6E6E6E]",
  "In Progress": "bg-[#1D2D3E] text-[#529CCA] border-l-[#2383E2]",
  Doubt: "bg-[#2D243B] text-[#A78BFA] border-l-[#8B71D9]",
  Stuck: "bg-[#3D2222] text-[#E06C65] border-l-[#E06C65]",
  "In Review": "bg-[#3B2E1E] text-[#D99B43] border-l-[#D99B43]",
  Done: "bg-[#1C3829] text-[#4DAB78] border-l-[#3FB37F]",
};

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getMondayOfWeek(base: Date): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const weekday = (copy.getDay() + 6) % 7; // Mon=0..Sun=6
  copy.setDate(copy.getDate() - weekday);
  return copy;
}

function formatHourLabel(hour: number) {
  if (hour === 12) return "12:00 PM";
  return hour < 12 ? `${hour}:00 AM` : `${hour - 12}:00 PM`;
}

function formatClockLabel(d: Date): string {
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function CalendarView() {
  const auth = useWorkspaceStore((s) => s.auth);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const selectedEventId = useWorkspaceStore((s) => s.selectedEventId);
  const setSelectedEventId = useWorkspaceStore((s) => s.setSelectedEventId);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const calendarViewMode = useWorkspaceStore((s) => s.calendarViewMode);
  const setCalendarViewMode = useWorkspaceStore((s) => s.setCalendarViewMode);
  const setView = useWorkspaceStore((s) => s.setView);
  const addCalendarEvent = useWorkspaceStore((s) => s.addCalendarEvent);
  const deleteCalendarEvent = useWorkspaceStore((s) => s.deleteCalendarEvent);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [now, setNow] = useState<Date>(() => new Date());
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState<string>(() => toIsoDate(new Date()));
  const [newStart, setNewStart] = useState(10);
  const [newDuration, setNewDuration] = useState(1);
  const [newLocation, setNewLocation] = useState("");
  const [newMeetingUrl, setNewMeetingUrl] = useState("");
  const [newColor, setNewColor] = useState<CalendarEvent["color"]>("blue");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [tagFilter, setTagFilter] = useState<string>("All");
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setDetailsOpen(false);
    }
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const todayIso = toIsoDate(now);
  const isAdmin = auth.role === "admin";

  // Visible events filtered by search & tag
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return calendarEvents.filter((e) => {
      if (tagFilter !== "All" && e.tag !== tagFilter) return false;
      if (q && !e.title.toLowerCase().includes(q) && !e.tag.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [calendarEvents, searchQuery, tagFilter]);

  // Real task deadlines from Supabase platformTasks (role-scoped)
  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return platformTasks.filter((t) => {
      const allowed =
        isAdmin ||
        (t.assignees?.length ? t.assignees : [t.assignee]).some(
          (m) => m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
        );
      if (!allowed) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [platformTasks, isAdmin, auth.user.name, searchQuery]);

  const uniqueTags = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const e of calendarEvents) {
      if (e.tag) set.add(e.tag);
    }
    return Array.from(set);
  }, [calendarEvents]);

  const selectedEvent =
    filteredEvents.find((e) => e.id === selectedEventId) ?? filteredEvents[0];

  // Real dates for current visible week/day
  const baseMonday = useMemo(() => {
    const mon = getMondayOfWeek(now);
    mon.setDate(mon.getDate() + weekOffset * 7);
    return mon;
  }, [now, weekOffset]);

  const weekColumns = useMemo(() => {
    const count = calendarViewMode === "week" ? 7 : 5;
    return Array.from({ length: count }, (_, i) => {
      const d = new Date(baseMonday);
      d.setDate(baseMonday.getDate() + i);
      return {
        date: d,
        iso: toIsoDate(d),
        label: d.toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
        }),
        isToday: toIsoDate(d) === todayIso,
      };
    });
  }, [baseMonday, calendarViewMode, todayIso]);

  const activeColumns = useMemo(() => {
    if (calendarViewMode === "day") {
      const focusDate = new Date(now);
      focusDate.setDate(now.getDate() + weekOffset);
      return [
        {
          date: focusDate,
          iso: toIsoDate(focusDate),
          label: focusDate.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
          }),
          isToday: toIsoDate(focusDate) === todayIso,
        },
      ];
    }
    return weekColumns;
  }, [calendarViewMode, now, weekOffset, todayIso, weekColumns]);

  // Real Month grid cells
  const monthDate = useMemo(
    () => new Date(now.getFullYear(), now.getMonth() + monthOffset, 1),
    [now, monthOffset]
  );

  const monthCells = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { date: Date; iso: string; day: number; inMonth: boolean }[] = [];

    for (let i = firstWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      cells.push({ date: d, iso: toIsoDate(d), day: d.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      cells.push({ date, iso: toIsoDate(date), day: d, inMonth: true });
    }
    const rem = 7 - (cells.length % 7);
    if (rem < 7) {
      for (let d = 1; d <= rem; d++) {
        const date = new Date(year, month + 1, d);
        cells.push({ date, iso: toIsoDate(date), day: d, inMonth: false });
      }
    }
    return cells;
  }, [monthDate]);

  const headerLabel = useMemo(() => {
    if (calendarViewMode === "month") {
      return monthDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }
    if (calendarViewMode === "day") {
      return activeColumns[0].date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    const first = activeColumns[0].date;
    const last = activeColumns[activeColumns.length - 1].date;
    const fm = first.toLocaleDateString("en-US", { month: "long" });
    const lm = last.toLocaleDateString("en-US", { month: "long" });
    return fm === lm
      ? `${fm} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`
      : `${fm} ${first.getDate()} – ${lm} ${last.getDate()}, ${last.getFullYear()}`;
  }, [calendarViewMode, monthDate, activeColumns]);

  const currentHourDec = now.getHours() + now.getMinutes() / 60;
  const showNowLine =
    activeColumns.some((c) => c.isToday) &&
    currentHourDec >= 7 &&
    currentHourDec <= 20;
  const currentTimeTop = (currentHourDec - 7) * HOUR_HEIGHT;

  function handlePrev() {
    if (calendarViewMode === "month") setMonthOffset((m) => m - 1);
    else setWeekOffset((w) => w - 1);
  }

  function handleNext() {
    if (calendarViewMode === "month") setMonthOffset((m) => m + 1);
    else setWeekOffset((w) => w + 1);
  }

  function handleToday() {
    setWeekOffset(0);
    setMonthOffset(0);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCalendarEvent({
      title: newTitle.trim(),
      date: newDate || todayIso,
      startHour: newStart,
      durationHours: newDuration,
      location: newLocation.trim() || "Online / Meet",
      color: newColor,
      tag: "Meeting",
      meetingUrl: newMeetingUrl.trim(),
    });
    setNewTitle("");
    setNewLocation("");
    setNewMeetingUrl("");
    setCreating(false);
    setDetailsOpen(true);
    pushToast("Event scheduled on calendar");
  }

  async function handleCopyMeetingUrl(url: string) {
    const clean = url.startsWith("http") ? url : `https://${url}`;
    await copyToClipboard(clean);
    pushToast("Meeting link copied");
  }

  return (
    <div className="flex h-full overflow-hidden bg-[#191919]">
      {/* Center Calendar Pane */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-3 sm:px-4 py-2.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-0.5 text-[12px]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous"
                className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="rounded px-2 py-1 font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next"
                className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="truncate text-[13px] font-semibold text-[#EBEBEB]">
              {headerLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11.5px]">
            <div className="flex items-center rounded-md border border-white/[0.08] bg-[#202020] p-0.5">
              {(
                [
                  { id: "day", label: "Day" },
                  { id: "5day", label: "5-Day" },
                  { id: "week", label: "Week" },
                  { id: "month", label: "Month" },
                ] as { id: CalendarViewMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setCalendarViewMode(m.id)}
                  className={cn(
                    "rounded px-2 py-1 transition-colors whitespace-nowrap",
                    calendarViewMode === m.id
                      ? "bg-[#2F2F2F] font-medium text-[#EBEBEB]"
                      : "text-[#9B9A97] hover:text-[#EBEBEB]"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {searchOpen ? (
              <div className="flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#202020] px-2">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-24 bg-transparent text-[11.5px] text-[#EBEBEB] outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchOpen(false);
                  }}
                  className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search events"
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            )}

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setShowFilterMenu((v) => !v)}
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]",
                  tagFilter !== "All" ? "bg-[#1D2D3E] text-[#529CCA]" : "text-[#9B9A97]"
                )}
              >
                <Filter className="h-3.5 w-3.5" />
              </button>
              {showFilterMenu && (
                <div className="absolute right-0 top-8 z-30 w-40 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl">
                  {uniqueTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setTagFilter(tag);
                        setShowFilterMenu(false);
                      }}
                      className="block w-full rounded px-2.5 py-1.5 text-left text-[11.5px] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setNewDate(todayIso);
                setCreating((v) => !v);
              }}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#2383E2] px-2.5 font-medium text-white hover:bg-[#1B72C7]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New event</span>
              <span className="sm:hidden">Add</span>
            </button>

            {!detailsOpen && selectedEvent && (
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                aria-label="Open event details"
                className="rounded p-1.5 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <Columns2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Inline New Event Composer */}
        {creating && (
          <form
            onSubmit={handleCreate}
            className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#202020] px-3 sm:px-4 py-2.5 text-[12px]"
          >
            <input
              type="text"
              autoFocus
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Event title..."
              className="h-8 min-w-[160px] flex-1 rounded border border-white/10 bg-[#191919] px-2.5 text-[#EBEBEB] outline-none focus:border-[#2383E2]"
            />
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="h-8 rounded border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
            />
            <select
              value={newStart}
              onChange={(e) => setNewStart(Number(e.target.value))}
              className="h-8 rounded border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
            >
              {HOURS.slice(0, 12).map((h) => (
                <option key={h} value={h}>
                  {formatHourLabel(h)}
                </option>
              ))}
            </select>
            <select
              value={newDuration}
              onChange={(e) => setNewDuration(Number(e.target.value))}
              className="h-8 rounded border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
            >
              <option value={0.5}>30m</option>
              <option value={1}>1h</option>
              <option value={1.5}>1.5h</option>
              <option value={2}>2h</option>
            </select>
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Location / Zoom"
              className="h-8 w-36 rounded border border-white/10 bg-[#191919] px-2.5 text-[#EBEBEB] outline-none"
            />
            <input
              type="text"
              value={newMeetingUrl}
              onChange={(e) => setNewMeetingUrl(e.target.value)}
              placeholder="Meet link (optional)"
              className="h-8 w-40 rounded border border-white/10 bg-[#191919] px-2.5 text-[#EBEBEB] outline-none"
            />
            <select
              value={newColor}
              onChange={(e) => setNewColor(e.target.value as CalendarEvent["color"])}
              className="h-8 rounded border border-white/10 bg-[#191919] px-2 text-[#EBEBEB] outline-none"
            >
              <option value="blue">Blue</option>
              <option value="emerald">Green</option>
              <option value="purple">Purple</option>
              <option value="amber">Amber</option>
            </select>
            <button
              type="submit"
              className="h-8 rounded bg-[#2383E2] px-3 font-medium text-white hover:bg-[#1B72C7]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="text-[#6E6E6E] hover:text-[#EBEBEB]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* MONTH VIEW */}
        {calendarViewMode === "month" ? (
          <div className="flex-1 overflow-auto ws-scroll p-2 sm:p-4">
            <div className="grid min-w-[540px] grid-cols-7 border-l border-t border-white/[0.08]">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div
                  key={d}
                  className="border-b border-r border-white/[0.08] bg-[#202020] px-2 py-1.5 text-[11px] font-medium text-[#9B9A97]"
                >
                  {d}
                </div>
              ))}
              {monthCells.map((cell) => {
                const isToday = cell.iso === todayIso;
                const dayEvents = filteredEvents.filter((e) => e.date === cell.iso);
                const dayTasks = visibleTasks.filter((t) => t.dueDate === cell.iso);
                return (
                  <div
                    key={cell.iso}
                    className={cn(
                      "min-h-[96px] border-b border-r border-white/[0.08] p-1.5",
                      !cell.inMonth && "bg-[#161616] text-[#525252]"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] tabular-nums",
                        isToday
                          ? "bg-[#2383E2] font-semibold text-white"
                          : "text-[#9B9A97]"
                      )}
                    >
                      {cell.day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            setSelectedEventId(ev.id);
                            setDetailsOpen(true);
                          }}
                          className={cn(
                            "block w-full truncate rounded border-l-2 px-1.5 py-0.5 text-left text-[10px] font-medium",
                            EVENT_COLORS[ev.color].bg,
                            EVENT_COLORS[ev.color].border,
                            EVENT_COLORS[ev.color].text
                          )}
                        >
                          {ev.title}
                        </button>
                      ))}
                      {dayTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setView("tasks");
                            setActiveTaskId(t.id);
                          }}
                          className={cn(
                            "flex w-full items-center gap-1 truncate rounded border-l-2 px-1.5 py-0.5 text-left text-[10px] font-medium",
                            TASK_PILL[t.status]
                          )}
                        >
                          <CheckSquare className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate">{t.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* DAY / 5-DAY / WEEK TIME GRID */
          <div className="flex-1 overflow-auto ws-scroll">
            <div className={calendarViewMode === "day" ? "min-w-0" : "min-w-[600px]"}>
              {/* Day headers + all-day task deadlines strip */}
              <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#191919]">
                <div
                  className="grid"
                  style={{
                    gridTemplateColumns: `64px repeat(${activeColumns.length}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="border-r border-white/[0.06]" />
                  {activeColumns.map((day) => (
                    <div
                      key={day.iso}
                      className={cn(
                        "border-r border-white/[0.06] last:border-r-0 py-2 text-center text-[12px] font-medium",
                        day.isToday ? "text-[#529CCA]" : "text-[#9B9A97]"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5",
                          day.isToday && "bg-[#1D2D3E] font-semibold text-[#529CCA]"
                        )}
                      >
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Live Task Deadlines row */}
                {visibleTasks.some((t) =>
                  activeColumns.some((c) => c.iso === t.dueDate)
                ) && (
                  <div
                    className="grid border-t border-white/[0.06] bg-[#202020]/70"
                    style={{
                      gridTemplateColumns: `64px repeat(${activeColumns.length}, minmax(0, 1fr))`,
                    }}
                  >
                    <div className="flex items-center justify-end border-r border-white/[0.06] pr-2 text-[9.5px] font-medium uppercase text-[#6E6E6E]">
                      Due
                    </div>
                    {activeColumns.map((day) => {
                      const dueHere = visibleTasks.filter((t) => t.dueDate === day.iso);
                      return (
                        <div
                          key={`due-${day.iso}`}
                          className="space-y-1 border-r border-white/[0.06] last:border-r-0 p-1"
                        >
                          {dueHere.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setView("tasks");
                                setActiveTaskId(t.id);
                              }}
                              className={cn(
                                "flex w-full items-center gap-1 truncate rounded border-l-2 px-1.5 py-0.5 text-left text-[10px] font-medium",
                                TASK_PILL[t.status]
                              )}
                            >
                              <CheckSquare className="h-2.5 w-2.5 shrink-0" />
                              <span className="truncate">{t.title}</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Time rows */}
              <div
                className="relative grid"
                style={{
                  gridTemplateColumns: `64px repeat(${activeColumns.length}, minmax(0, 1fr))`,
                  height: `${HOURS.length * HOUR_HEIGHT}px`,
                }}
              >
                <div className="relative border-r border-white/[0.06]">
                  {HOURS.map((hour, i) => (
                    <div
                      key={hour}
                      className="pr-2 text-right text-[10.5px] text-[#6E6E6E] tabular-nums"
                      style={{ height: `${HOUR_HEIGHT}px`, paddingTop: i === 0 ? "4px" : "0px" }}
                    >
                      <span className={i === 0 ? "" : "-translate-y-2 inline-block"}>
                        {formatHourLabel(hour)}
                      </span>
                    </div>
                  ))}
                </div>

                {activeColumns.map((day) => {
                  const colEvents = filteredEvents.filter((e) => e.date === day.iso);
                  return (
                    <div
                      key={day.iso}
                      className={cn(
                        "relative border-r border-white/[0.06] last:border-r-0",
                        day.isToday && "bg-[#1D2D3E]/20"
                      )}
                    >
                      {HOURS.map((h) => (
                        <div
                          key={h}
                          onClick={() => {
                            setNewDate(day.iso);
                            setNewStart(h);
                            setCreating(true);
                          }}
                          className="cursor-pointer border-b border-white/[0.05] hover:bg-white/[0.02]"
                          style={{ height: `${HOUR_HEIGHT}px` }}
                        />
                      ))}

                      {colEvents.map((ev) => {
                        const top = (ev.startHour - 7) * HOUR_HEIGHT + 2;
                        const height = Math.max(ev.durationHours * HOUR_HEIGHT - 4, 42);
                        const isSelected = selectedEvent?.id === ev.id;
                        const palette = EVENT_COLORS[ev.color];

                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEventId(ev.id);
                              setDetailsOpen(true);
                            }}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className={cn(
                              "absolute left-1.5 right-1.5 z-10 flex flex-col justify-between overflow-hidden rounded-md border-l-[3px] px-2.5 py-1.5 text-left transition-colors",
                              palette.bg,
                              palette.border,
                              palette.text,
                              isSelected && palette.selectedRing
                            )}
                          >
                            <div>
                              <p className="truncate text-[11.5px] font-semibold leading-tight">
                                {ev.title}
                              </p>
                              <div className="mt-1">
                                <AvatarGroup
                                  size="xs"
                                  members={ev.attendees.slice(0, 3).map((a) => ({
                                    initials: a.initials,
                                    color: a.color,
                                  }))}
                                />
                              </div>
                            </div>
                            <p className="truncate text-[10px] opacity-80">
                              {ev.location}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}

                {/* Live real-clock current time indicator */}
                {showNowLine && (
                  <div
                    className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                    style={{ top: `${currentTimeTop}px` }}
                  >
                    <span className="ml-1 inline-flex h-[18px] items-center rounded bg-[#E06C65] px-1.5 text-[9.5px] font-semibold text-white whitespace-nowrap tabular-nums">
                      {formatClockLabel(now)}
                    </span>
                    <span className="-ml-0.5 h-2 w-2 rounded-full bg-[#E06C65]" />
                    <div className="h-[1.5px] flex-1 bg-[#E06C65]" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Event Details Panel (shown when an event exists & selected) */}
      {detailsOpen && selectedEvent && (
        <>
          <div
            className="fixed inset-0 z-[55] bg-black/50 md:hidden"
            onClick={() => setDetailsOpen(false)}
          />
          <aside className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[82dvh] flex-col justify-between rounded-t-2xl border-t border-white/10 bg-[#202020] shadow-2xl md:static md:z-auto md:h-full md:max-h-none md:w-[300px] md:shrink-0 md:rounded-none md:border-l md:border-t-0 md:shadow-none">
            <div className="flex-1 overflow-y-auto ws-scroll p-4">
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <span className="text-[12.5px] font-medium text-[#9B9A97]">
                  Event Details
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      deleteCalendarEvent(selectedEvent.id);
                      pushToast(`Deleted "${selectedEvent.title}"`);
                    }}
                    aria-label="Delete event"
                    title="Delete event"
                    className="rounded p-1 text-[#6E6E6E] hover:bg-[#3D2222] hover:text-[#E06C65]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailsOpen(false)}
                    aria-label="Close event details"
                    className="rounded p-1 text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[19px] font-bold tracking-tight text-[#EBEBEB]">
                  {selectedEvent.title}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setBookmarked((b) => ({
                      ...b,
                      [selectedEvent.id]: !b[selectedEvent.id],
                    }))
                  }
                  aria-label="Bookmark event"
                  className="mt-1 rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F]"
                >
                  <Bookmark
                    className={cn(
                      "h-3.5 w-3.5",
                      bookmarked[selectedEvent.id] && "fill-[#529CCA] text-[#529CCA]"
                    )}
                  />
                </button>
              </div>

              <span className="mt-2 inline-flex rounded bg-[#1D2D3E] px-2 py-0.5 text-[10.5px] font-medium text-[#529CCA]">
                {selectedEvent.tag}
              </span>

              <p className="mt-2.5 text-[11.5px] text-[#9B9A97]">
                {selectedEvent.date ? formatShortDate(selectedEvent.date) : selectedEvent.dateLabel}{" "}
                • {selectedEvent.timeRange}
              </p>

              <div className="mt-4 space-y-2">
                {selectedEvent.meetingUrl && (
                  <a
                    href={
                      selectedEvent.meetingUrl.startsWith("http")
                        ? selectedEvent.meetingUrl
                        : `https://${selectedEvent.meetingUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#2383E2] text-[12.5px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
                  >
                    <Video className="h-3.5 w-3.5" />
                    Join Video Call
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setView("meetings")}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-[#242424] text-[12.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] transition-colors"
                >
                  <FileText className="h-3.5 w-3.5 text-[#9B9A97]" />
                  Open Meeting Notes
                </button>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <p className="mb-2.5 text-[11.5px] font-medium text-[#EBEBEB]">
                  Attendees ({selectedEvent.attendees.length})
                </p>
                <div className="space-y-2">
                  {selectedEvent.attendees.map((att) => (
                    <div key={att.name} className="flex items-center gap-2 text-[11.5px]">
                      <Avatar initials={att.initials} color={att.color} size="sm" />
                      <span className="truncate text-[#EBEBEB]">
                        {att.name}{" "}
                        <span className="text-[#6E6E6E]">({att.role})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <p className="mb-2 text-[11.5px] font-medium text-[#EBEBEB]">
                  Location
                </p>
                <p className="text-[11.5px] text-[#9B9A97]">{selectedEvent.location}</p>
              </div>

              {selectedEvent.agenda.length > 0 && (
                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  <p className="mb-2 text-[11.5px] font-medium text-[#EBEBEB]">
                    Agenda
                  </p>
                  <ul className="list-disc space-y-1.5 pl-4 text-[11.5px] text-[#9B9A97]">
                    {selectedEvent.agenda.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {selectedEvent.meetingUrl && (
              <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-[11px] text-[#9B9A97]">
                <span className="truncate">
                  Link: <span className="text-[#C8C7C4]">{selectedEvent.meetingUrl}</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyMeetingUrl(selectedEvent.meetingUrl)}
                  aria-label="Copy video link"
                  className="ml-2 rounded p-1 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  <Link2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </aside>
        </>
      )}
    </div>
  );
}
