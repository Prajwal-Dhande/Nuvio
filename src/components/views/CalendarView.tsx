"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  Filter,
  Link2,
  Plus,
  Search,
  Video,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { CalendarEvent, CalendarViewMode } from "@/store/types";
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { cn, copyToClipboard } from "@/lib/utils";

const DAYS = [
  { label: "Mon 16", index: 0 },
  { label: "Tue 17", index: 1 },
  { label: "Wed 18", index: 2 },
  { label: "Thu 19", index: 3 },
  { label: "Fri 20", index: 4 },
];

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const HOUR_HEIGHT = 60; // px per hour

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

function formatHourLabel(hour: number) {
  if (hour === 12) return "12:00 PM";
  return hour < 12 ? `${hour}:00 AM` : `${hour - 12}:00 PM`;
}

export function CalendarView() {
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const selectedEventId = useWorkspaceStore((s) => s.selectedEventId);
  const setSelectedEventId = useWorkspaceStore((s) => s.setSelectedEventId);
  const calendarViewMode = useWorkspaceStore((s) => s.calendarViewMode);
  const setCalendarViewMode = useWorkspaceStore((s) => s.setCalendarViewMode);
  const setView = useWorkspaceStore((s) => s.setView);
  const addCalendarEvent = useWorkspaceStore((s) => s.addCalendarEvent);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [detailsOpen, setDetailsOpen] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setDetailsOpen(false);
    }
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDay, setNewDay] = useState(2);
  const [newStart, setNewStart] = useState(13);
  const [newColor, setNewColor] = useState<CalendarEvent["color"]>("emerald");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [tagFilter, setTagFilter] = useState<string>("All");
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});

  // Calendar grid events (exclude the duplicate Home-summary mirror unless clicked)
  const gridEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return calendarEvents.filter((e) => {
      if (e.homeSummaryBar) return false;
      if (tagFilter !== "All" && e.tag !== tagFilter) return false;
      if (q && !e.title.toLowerCase().includes(q) && !e.tag.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [calendarEvents, searchQuery, tagFilter]);

  const selectedEvent =
    calendarEvents.find((e) => e.id === selectedEventId) ??
    gridEvents.find((e) => e.id === "evt-cal-3") ??
    gridEvents[0];

  const activeColumns =
    calendarViewMode === "day"
      ? [DAYS[2]]
      : calendarViewMode === "week"
      ? [...DAYS, { label: "Sat 21", index: 5 }, { label: "Sun 22", index: 6 }]
      : DAYS;

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCalendarEvent({
      title: newTitle,
      dayIndex: newDay,
      startHour: newStart,
      durationHours: 1,
      location: "Room B / Zoom",
      color: newColor,
      tag: "Meeting",
    });
    setNewTitle("");
    setCreating(false);
    setDetailsOpen(true);
    pushToast("Event scheduled");
  }

  async function handleCopyMeetingUrl(url: string) {
    await copyToClipboard(`https://${url}`);
    pushToast("Meeting link copied");
  }

  const startDate = new Date(2026, 2, 16 + weekOffset * 7);
  const endDate = new Date(2026, 2, 20 + weekOffset * 7);
  const startMonth = startDate.toLocaleDateString("en-US", { month: "long" });
  const endMonth = endDate.toLocaleDateString("en-US", { month: "long" });
  const rangeLabel =
    startMonth === endMonth
      ? `${startMonth} ${startDate.getDate()} – ${endDate.getDate()}, ${endDate.getFullYear()}`
      : `${startMonth} ${startDate.getDate()} – ${endMonth} ${endDate.getDate()}, ${endDate.getFullYear()}`;

  // Coral current time line at 10:45 AM
  const currentTimeTop = (10.75 - 8) * HOUR_HEIGHT;

  return (
    <div className="flex h-full overflow-hidden bg-[#191919]">
      {/* Center Calendar Pane */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-[12px]">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                aria-label="Previous week"
                className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className="rounded px-2 py-1 font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                aria-label="Next week"
                className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="ml-1 text-[13px] font-semibold text-[#EBEBEB]">
              {rangeLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
            <div className="flex items-center rounded-md border border-white/[0.08] bg-[#202020] p-0.5">
              {(
                [
                  { id: "day", label: "Day" },
                  { id: "5day", label: "5-Day Week" },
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
                  placeholder="Search events..."
                  className="w-28 bg-transparent text-[11.5px] text-[#EBEBEB] outline-none"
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
                className="inline-flex h-7 items-center gap-1 rounded px-2 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Search</span>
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
                <span className="hidden xl:inline">
                  {tagFilter === "All" ? "Filter" : tagFilter}
                </span>
              </button>
              {showFilterMenu && (
                <div className="absolute right-0 top-8 z-30 w-40 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl">
                  {[
                    "All",
                    "Engineering",
                    "Design Critique",
                    "Product Design",
                    "External",
                    "All Hands",
                  ].map((tag) => (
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
              onClick={() => setCreating((v) => !v)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
            >
              <Plus className="h-3.5 w-3.5" />
              New event
            </button>

            {!detailsOpen && (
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

        {/* Inline new event bar */}
        {creating && (
          <form
            onSubmit={handleCreate}
            className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#202020] px-4 py-2.5"
          >
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Event title..."
              className="h-7 min-w-[160px] flex-1 rounded border border-white/10 bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] outline-none"
            />
            <select
              value={newDay}
              onChange={(e) => setNewDay(Number(e.target.value))}
              className="h-7 rounded border border-white/10 bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
            >
              {DAYS.map((d) => (
                <option key={d.index} value={d.index}>
                  {d.label}
                </option>
              ))}
            </select>
            <select
              value={newStart}
              onChange={(e) => setNewStart(Number(e.target.value))}
              className="h-7 rounded border border-white/10 bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
            >
              {HOURS.slice(0, 9).map((h) => (
                <option key={h} value={h}>
                  {formatHourLabel(h)}
                </option>
              ))}
            </select>
            <select
              value={newColor}
              onChange={(e) => setNewColor(e.target.value as CalendarEvent["color"])}
              className="h-7 rounded border border-white/10 bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
            >
              <option value="blue">Blue</option>
              <option value="emerald">Green</option>
              <option value="purple">Purple</option>
              <option value="amber">Amber</option>
            </select>
            <button
              type="submit"
              className="h-7 rounded bg-[#2383E2] px-3 text-[11.5px] font-medium text-white hover:bg-[#1B72C7]"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="text-[#6E6E6E] hover:text-[#EBEBEB]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        {/* Calendar Grid or Month View */}
        {calendarViewMode === "month" ? (
          <div className="flex-1 overflow-y-auto ws-scroll p-4">
            <div className="grid grid-cols-7 border-l border-t border-white/[0.08]">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div
                  key={d}
                  className="border-b border-r border-white/[0.08] bg-[#202020] px-2 py-1.5 text-[11px] font-medium text-[#9B9A97]"
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: 35 }).map((_, idx) => {
                const dayNum = idx < 31 ? idx + 1 : idx - 30;
                const inMonth = idx < 31;
                const dayEvents = inMonth && dayNum >= 16 && dayNum <= 20
                  ? gridEvents.filter((e) => e.dayIndex === dayNum - 16)
                  : [];
                return (
                  <div
                    key={idx}
                    className={cn(
                      "min-h-[96px] border-b border-r border-white/[0.08] p-1.5",
                      !inMonth && "bg-[#161616] text-[#525252]"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                        dayNum === 18 && inMonth
                          ? "bg-[#2383E2] font-semibold text-white"
                          : "text-[#9B9A97]"
                      )}
                    >
                      {dayNum}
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
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-auto ws-scroll">
            <div className="min-w-[600px]">
              {/* Day headers */}
              <div
                className="sticky top-0 z-20 grid border-b border-white/[0.08] bg-[#191919]"
                style={{
                  gridTemplateColumns: `64px repeat(${activeColumns.length}, minmax(0, 1fr))`,
                }}
              >
                <div className="border-r border-white/[0.06]" />
                {activeColumns.map((day) => (
                  <div
                    key={day.label}
                    className={cn(
                      "border-r border-white/[0.06] last:border-r-0 py-2.5 text-center text-[12px] font-medium",
                      day.index === 2 ? "text-[#EBEBEB]" : "text-[#9B9A97]"
                    )}
                  >
                    {day.label}
                  </div>
                ))}
              </div>

              {/* Time rows + event overlay */}
              <div
                className="relative grid"
                style={{
                  gridTemplateColumns: `64px repeat(${activeColumns.length}, minmax(0, 1fr))`,
                  height: `${HOURS.length * HOUR_HEIGHT}px`,
                }}
              >
                {/* Time gutter */}
                <div className="relative border-r border-white/[0.06]">
                  {HOURS.map((hour, i) => (
                    <div
                      key={hour}
                      className="pr-2 text-right text-[10.5px] text-[#6E6E6E]"
                      style={{ height: `${HOUR_HEIGHT}px`, paddingTop: i === 0 ? "4px" : "0px" }}
                    >
                      <span className={i === 0 ? "" : "-translate-y-2 inline-block"}>
                        {formatHourLabel(hour)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Day columns */}
                {activeColumns.map((day) => {
                  const colEvents = gridEvents.filter((e) => e.dayIndex === day.index);
                  return (
                    <div
                      key={day.label}
                      className="relative border-r border-white/[0.06] last:border-r-0"
                    >
                      {HOURS.map((h) => (
                        <div
                          key={h}
                          className="border-b border-white/[0.05]"
                          style={{ height: `${HOUR_HEIGHT}px` }}
                        />
                      ))}

                      {colEvents.map((ev) => {
                        const top = (ev.startHour - 8) * HOUR_HEIGHT + 2;
                        const height = Math.max(ev.durationHours * HOUR_HEIGHT - 4, 42);
                        const isSelected = selectedEvent?.id === ev.id;
                        const palette = EVENT_COLORS[ev.color];

                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => {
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

                {/* Coral-red current time indicator (10:45 AM) */}
                <div
                  className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                  style={{ top: `${currentTimeTop}px` }}
                >
                  <span className="ml-1 inline-flex h-[18px] items-center rounded bg-[#E06C65] px-1.5 text-[9.5px] font-semibold text-white whitespace-nowrap">
                    10:45 AM
                  </span>
                  <span className="-ml-0.5 h-2 w-2 rounded-full bg-[#E06C65]" />
                  <div className="h-[1.5px] flex-1 bg-[#E06C65]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Event Details Panel (slide-up sheet on mobile, docked pane on md+) */}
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
              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                aria-label="Close event details"
                className="rounded p-0.5 text-[#6E6E6E] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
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
              {selectedEvent.dateLabel} • {selectedEvent.timeRange}
            </p>

            {/* Primary CTA buttons */}
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() =>
                  pushToast(`Joining ${selectedEvent.title} video call...`)
                }
                className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#2383E2] text-[12.5px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
              >
                <Video className="h-3.5 w-3.5" />
                Join Video Call
              </button>
              <button
                type="button"
                onClick={() => setView("meetings")}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-white/10 bg-[#242424] text-[12.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#9B9A97]" />
                Open Meeting Notes
              </button>
            </div>

            {/* Attendees */}
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <p className="mb-2.5 text-[11.5px] font-medium text-[#EBEBEB]">
                Attendees ({selectedEvent.attendees.length + selectedEvent.extraAttendees})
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
                {selectedEvent.extraAttendees > 0 && (
                  <div className="flex items-center gap-2 pt-0.5 text-[11px] text-[#9B9A97]">
                    <AvatarGroup
                      size="xs"
                      members={[
                        { initials: "DK", color: "#EA580C" },
                        { initials: "LW", color: "#8B5CF6" },
                        { initials: "ST", color: "#DC2626" },
                      ]}
                    />
                    <span>+{selectedEvent.extraAttendees} others</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description & Agenda */}
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <p className="mb-2 text-[11.5px] font-medium text-[#EBEBEB]">
                Description &amp; Agenda
              </p>
              <ul className="space-y-1.5 pl-4 text-[11.5px] text-[#9B9A97] list-disc">
                {selectedEvent.agenda.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Linked Docs */}
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <p className="mb-2 text-[11.5px] font-medium text-[#EBEBEB]">
                Linked Docs
              </p>
              <div className="space-y-1.5">
                {selectedEvent.linkedDocs.map((doc) => (
                  <button
                    key={doc.title}
                    type="button"
                    onClick={() => setView(doc.targetView, doc.targetPageId)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-[11.5px] text-[#C8C7C4] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#9B9A97]" />
                    <span className="truncate">{doc.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Meeting URL footer */}
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-[11px] text-[#9B9A97]">
            <span className="truncate">
              Video: <span className="text-[#C8C7C4]">{selectedEvent.meetingUrl}</span>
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
          </aside>
        </>
      )}
    </div>
  );
}
