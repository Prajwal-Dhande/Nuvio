"use client";

import { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Flame, Trophy } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { getOverallStreaks, toDateKey } from "@/lib/productivity";
import { cn } from "@/lib/utils";

function heatColor(ratio: number, isLight: boolean): string {
  if (ratio <= 0) return isLight ? "#ECECE8" : "#262626";
  if (ratio < 0.35) return isLight ? "#CFE3F7" : "#1B3A57";
  if (ratio < 0.65) return isLight ? "#8FC0EE" : "#1D5387";
  if (ratio < 1) return isLight ? "#4E9AE2" : "#1F6CB5";
  return "#2383E2";
}

export function AnalyticsView() {
  const habits = useWorkspaceStore((s) => s.habits);
  const habitLogs = useWorkspaceStore((s) => s.habitLogs);
  const theme = useWorkspaceStore((s) => s.theme);
  const isLight = theme === "light";

  const [historyRange, setHistoryRange] = useState<90 | 180 | 365>(90);
  const [barRange, setBarRange] = useState<7 | 14 | 30 | 60>(30);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const today = useMemo(() => new Date(), []);
  const { bestStreak, perfectDays30 } = useMemo(
    () => getOverallStreaks(habits, habitLogs, today),
    [habits, habitLogs, today]
  );

  const { avg30, bestDayPct, historyCells, barSeries } = useMemo(() => {
    let totalPct30 = 0;
    let bestPct = 0;

    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const count = (habitLogs[toDateKey(d)] ?? []).filter((id) =>
        habits.some((h) => h.id === id)
      ).length;
      const pct = habits.length > 0 ? Math.round((count / habits.length) * 100) : 0;
      totalPct30 += pct;
      if (pct > bestPct) bestPct = pct;
    }

    const cells: { key: string; label: string; count: number; ratio: number }[] = [];
    for (let i = historyRange - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      const count = (habitLogs[key] ?? []).filter((id) =>
        habits.some((h) => h.id === id)
      ).length;
      const ratio = habits.length > 0 ? count / habits.length : 0;
      cells.push({
        key,
        label: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        count,
        ratio,
      });
    }

    const bars: { key: string; short: string; pct: number }[] = [];
    for (let i = barRange - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      const count = (habitLogs[key] ?? []).filter((id) =>
        habits.some((h) => h.id === id)
      ).length;
      const pct = habits.length > 0 ? Math.round((count / habits.length) * 100) : 0;
      bars.push({
        key,
        short: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        pct,
      });
    }

    return {
      avg30: Math.round(totalPct30 / 30),
      bestDayPct: bestPct,
      historyCells: cells,
      barSeries: bars,
    };
  }, [habits, habitLogs, today, historyRange, barRange]);

  const selectedCell = historyCells.find((c) => c.key === selectedDateKey);
  const selectedHabits = selectedCell
    ? habits.filter((h) => (habitLogs[selectedCell.key] ?? []).includes(h.id))
    : [];

  return (
    <div className="h-full overflow-y-auto ws-scroll px-5 sm:px-10 py-8 pb-24">
      <div className="mx-auto max-w-[1040px]">
        <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
          Analytics
        </h1>
        <p className="mt-1 text-[13.5px] text-[#9B9A97]">
          All habits • tap any cell or bar for details
        </p>

        {/* 4 Summary Metric Cards */}
        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <div className="flex items-center justify-between">
              <CheckCircle2 className="h-4 w-4 text-[#4DAB78]" />
              <span className="text-[11px] text-[#6E6E6E]">30d</span>
            </div>
            <p className="mt-4 text-[26px] font-bold tracking-tight text-[#EBEBEB]">
              {avg30}%
            </p>
            <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#6E6E6E]">
              Avg Completion
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <Trophy className="h-4 w-4 text-[#D99B43]" />
            <p className="mt-4 text-[26px] font-bold tracking-tight text-[#EBEBEB]">
              {bestDayPct}%
            </p>
            <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#6E6E6E]">
              Best Day
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <Calendar className="h-4 w-4 text-[#529CCA]" />
            <p className="mt-4 text-[26px] font-bold tracking-tight text-[#EBEBEB]">
              {perfectDays30}
            </p>
            <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#6E6E6E]">
              Perfect Days <span className="normal-case">(last 30 days)</span>
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <Flame className="h-4 w-4 text-[#E06C65]" />
            <p className="mt-4 text-[26px] font-bold tracking-tight text-[#EBEBEB]">
              {bestStreak}d
            </p>
            <p className="text-[10.5px] font-medium uppercase tracking-wider text-[#6E6E6E]">
              Longest Streak
            </p>
          </div>
        </div>

        {/* Contribution History Heatmap */}
        <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#202020] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h2 className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-[#9B9A97]">
              <Calendar className="h-3.5 w-3.5" />
              Contribution History
            </h2>

            <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#191919] p-0.5 text-[11px]">
              {(
                [
                  { days: 90, label: "3 mo" },
                  { days: 180, label: "6 mo" },
                  { days: 365, label: "1 yr" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setHistoryRange(opt.days)}
                  className={cn(
                    "rounded px-2 py-0.5 transition-colors",
                    historyRange === opt.days
                      ? "bg-[#2F2F2F] font-medium text-[#EBEBEB]"
                      : "text-[#6E6E6E] hover:text-[#EBEBEB]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_220px]">
            <div className="overflow-x-auto pb-1">
              <div className="flex flex-wrap gap-[4px] min-w-[300px]">
                {historyCells.map((cell) => (
                  <button
                    key={cell.key}
                    type="button"
                    title={`${cell.label}: ${cell.count}/${habits.length} completed`}
                    onClick={() => setSelectedDateKey(cell.key)}
                    style={{ backgroundColor: heatColor(cell.ratio, isLight) }}
                    className={cn(
                      "h-3.5 w-3.5 rounded-[3px] transition-transform hover:scale-125",
                      selectedDateKey === cell.key && "ring-2 ring-[#EBEBEB]"
                    )}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[10.5px] text-[#6E6E6E]">
                <span>Less</span>
                {[0, 0.25, 0.5, 0.75, 1].map((r) => (
                  <span
                    key={r}
                    style={{ backgroundColor: heatColor(r, isLight) }}
                    className="h-2.5 w-2.5 rounded-[2px]"
                  />
                ))}
                <span>More</span>
              </div>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-[#191919] p-3">
              {selectedCell ? (
                <div>
                  <p className="text-[11.5px] font-semibold text-[#EBEBEB]">
                    {selectedCell.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9B9A97]">
                    {selectedCell.count} of {habits.length} habits completed
                  </p>
                  <div className="mt-2.5 space-y-1">
                    {selectedHabits.length > 0 ? (
                      selectedHabits.map((h) => (
                        <p key={h.id} className="text-[11px] text-[#4DAB78]">
                          ✓ {h.title}
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] text-[#6E6E6E]">
                        No completions logged.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex h-full min-h-[84px] flex-col items-center justify-center text-center text-[11px] text-[#6E6E6E]">
                  <Calendar className="h-4 w-4 mb-1.5 opacity-60" />
                  Tap a cell for details
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Daily Completion Rate Bar Chart */}
        <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#202020] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
            <h2 className="text-[11.5px] font-semibold uppercase tracking-wider text-[#9B9A97]">
              Daily Completion Rate
            </h2>
            <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#191919] p-0.5 text-[11px]">
              {([7, 14, 30, 60] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setBarRange(days)}
                  className={cn(
                    "rounded px-2 py-0.5 transition-colors",
                    barRange === days
                      ? "bg-[#2F2F2F] font-medium text-[#EBEBEB]"
                      : "text-[#6E6E6E] hover:text-[#EBEBEB]"
                  )}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex h-40 items-end gap-1.5 overflow-x-auto pb-1">
            {barSeries.map((bar) => (
              <button
                key={bar.key}
                type="button"
                title={`${bar.short}: ${bar.pct}%`}
                onClick={() => setSelectedDateKey(bar.key)}
                className="group flex h-full min-w-[8px] flex-1 flex-col items-center justify-end"
              >
                <span
                  style={{ height: `${Math.max(4, bar.pct)}%` }}
                  className={cn(
                    "w-full rounded-t-[3px] transition-colors",
                    bar.pct === 0
                      ? isLight
                        ? "bg-[#E6E6E4]"
                        : "bg-[#2A2A2A]"
                      : "bg-[#2383E2] group-hover:bg-[#52A6F2]"
                  )}
                />
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#6E6E6E]">
            <span>{barSeries[0]?.short}</span>
            <span>Today</span>
          </div>
        </section>
      </div>
    </div>
  );
}
