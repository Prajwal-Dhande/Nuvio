"use client";

import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Lightbulb,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { DAILY_TIPS } from "@/store/seed";
import { HabitItem } from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import {
  getHabitStreak,
  getLevelInfo,
  getOverallStreaks,
  toDateKey,
} from "@/lib/productivity";
import { cn, getGreeting } from "@/lib/utils";

const CATEGORY_TONE: Record<HabitItem["category"], string> = {
  "Deep Work": "bg-[#1D2D3E] text-[#529CCA]",
  Health: "bg-[#1C3829] text-[#4DAB78]",
  Learning: "bg-[#2D243B] text-[#A78BFA]",
  Personal: "bg-[#3B2E1E] text-[#D99B43]",
};

export function HabitsView() {
  const habits = useWorkspaceStore((s) => s.habits);
  const habitLogs = useWorkspaceStore((s) => s.habitLogs);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);
  const reminders = useWorkspaceStore((s) => s.reminders);
  const goals = useWorkspaceStore((s) => s.goals);
  const xp = useWorkspaceStore((s) => s.xp);

  const toggleHabitForDate = useWorkspaceStore((s) => s.toggleHabitForDate);
  const addHabit = useWorkspaceStore((s) => s.addHabit);
  const deleteHabit = useWorkspaceStore((s) => s.deleteHabit);
  const toggleHomeTask = useWorkspaceStore((s) => s.toggleHomeTask);
  const addHomeTask = useWorkspaceStore((s) => s.addHomeTask);
  const toggleReminder = useWorkspaceStore((s) => s.toggleReminder);
  const addReminder = useWorkspaceStore((s) => s.addReminder);
  const deleteReminder = useWorkspaceStore((s) => s.deleteReminder);

  const [addingHabit, setAddingHabit] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<HabitItem["category"]>("Deep Work");
  const [frequency, setFrequency] = useState<HabitItem["frequency"]>("Daily");
  const [goalId, setGoalId] = useState("");

  const [tasksOpen, setTasksOpen] = useState(true);
  const [quickTask, setQuickTask] = useState("");
  const [remindersOpen, setRemindersOpen] = useState(true);
  const [addingReminder, setAddingReminder] = useState(false);
  const [remTitle, setRemTitle] = useState("");
  const [remTime, setRemTime] = useState("08:00 AM");

  const today = new Date();
  const todayKey = toDateKey(today);
  const weekday = today.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = today.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  const tip = DAILY_TIPS[today.getDate() % DAILY_TIPS.length];

  const completedIds = habitLogs[todayKey] ?? [];
  const completedCount = habits.filter((h) => completedIds.includes(h.id)).length;
  const pct = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  const { currentStreak, bestStreak } = getOverallStreaks(habits, habitLogs, today);
  const levelInfo = getLevelInfo(xp);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (pct / 100) * circumference;

  function handleAddHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit({ title, category, frequency, xpReward: 20, goalId: goalId || undefined });
    setTitle("");
    setGoalId("");
    setAddingHabit(false);
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTask.trim()) return;
    addHomeTask(quickTask, "Medium");
    setQuickTask("");
  }

  function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remTitle.trim()) return;
    addReminder(remTitle, remTime);
    setRemTitle("");
    setAddingReminder(false);
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-5 sm:px-10 py-8 pb-24">
      <div className="mx-auto max-w-[1040px]">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
              {weekday}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#9B9A97]">
              {getGreeting(today)} • {monthDay}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddingHabit(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12.5px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Habit
            <span className="ml-1 hidden sm:inline rounded bg-white/15 px-1 text-[10px]">
              H
            </span>
          </button>
        </div>

        {/* Main 2-column layout */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px] items-start">
          {/* Left: Habits, Tasks, Reminders */}
          <div className="space-y-6 min-w-0">
            {/* Inline Habit Composer */}
            {addingHabit && (
              <form
                onSubmit={handleAddHabit}
                className="rounded-xl border border-white/10 bg-[#242424] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#EBEBEB]">
                    New daily habit
                  </span>
                  <button
                    type="button"
                    onClick={() => setAddingHabit(false)}
                    className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Write 300 words, 30 min workout..."
                  className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-3 text-[13px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as HabitItem["category"])
                    }
                    className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
                  >
                    <option value="Deep Work">Deep Work</option>
                    <option value="Health">Health</option>
                    <option value="Learning">Learning</option>
                    <option value="Personal">Personal</option>
                  </select>
                  <select
                    value={frequency}
                    onChange={(e) =>
                      setFrequency(e.target.value as HabitItem["frequency"])
                    }
                    className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekdays">Weekdays</option>
                  </select>
                  <select
                    value={goalId}
                    onChange={(e) => setGoalId(e.target.value)}
                    className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
                  >
                    <option value="">No linked goal</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="ml-auto h-8 rounded-md bg-[#2383E2] px-4 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
                  >
                    Create habit
                  </button>
                </div>
              </form>
            )}

            {/* Today's Habits */}
            <section>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6E6E6E]">
                Today&apos;s Habits
              </p>

              {habits.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-[#202020] py-14 px-6 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#242424] text-[#9B9A97]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-[14px] font-semibold text-[#EBEBEB]">
                    No habits yet
                  </p>
                  <p className="mx-auto mt-1 max-w-xs text-[12.5px] text-[#9B9A97]">
                    Start tracking your first habit to build streaks, earn XP, and level up.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAddingHabit(true)}
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2383E2] px-4 text-[12.5px] font-medium text-white hover:bg-[#1B72C7]"
                  >
                    <Plus className="h-4 w-4" />
                    Create your first habit
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {habits.map((habit) => {
                    const done = completedIds.includes(habit.id);
                    const streak = getHabitStreak(habit.id, habitLogs, today);
                    return (
                      <div
                        key={habit.id}
                        className="group flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#202020] px-3.5 py-3 transition-colors hover:bg-[#242424]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Checkbox
                            size="md"
                            checked={done}
                            onChange={() => toggleHabitForDate(habit.id, todayKey)}
                            ariaLabel={habit.title}
                          />
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate text-[13.5px] font-medium",
                                done
                                  ? "line-through text-[#6E6E6E]"
                                  : "text-[#EBEBEB]"
                              )}
                            >
                              {habit.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                              <span
                                className={cn(
                                  "rounded px-1.5 py-0.5 font-medium",
                                  CATEGORY_TONE[habit.category]
                                )}
                              >
                                {habit.category}
                              </span>
                              <span className="text-[#6E6E6E]">{habit.frequency}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 text-[11.5px]">
                          <span className="inline-flex items-center gap-1 rounded bg-[#2A2A2A] px-1.5 py-0.5 text-[#D99B43]">
                            <Flame className="h-3 w-3" />
                            {streak}d
                          </span>
                          <span className="hidden sm:inline text-[#6E6E6E]">
                            +{habit.xpReward} XP
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteHabit(habit.id)}
                            aria-label="Delete habit"
                            className="hidden rounded p-1 text-[#6E6E6E] hover:text-[#E06C65] group-hover:inline-flex"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Quick Tasks section */}
            <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
              <button
                type="button"
                onClick={() => setTasksOpen((v) => !v)}
                className="flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#9B9A97]"
              >
                <span>Tasks ({homeTasks.filter((t) => !t.completed).length} open)</span>
                {tasksOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {tasksOpen && (
                <div className="mt-3 space-y-2.5">
                  <form onSubmit={handleAddTask} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={quickTask}
                      onChange={(e) => setQuickTask(e.target.value)}
                      placeholder="+ Add a task..."
                      className="h-9 flex-1 rounded-md border border-white/[0.08] bg-[#191919] px-3 text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
                    />
                    {quickTask.trim() && (
                      <button
                        type="submit"
                        className="h-9 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white"
                      >
                        Add
                      </button>
                    )}
                  </form>

                  <div className="divide-y divide-white/[0.05]">
                    {homeTasks.slice(0, 4).map((t) => (
                      <div key={t.id} className="flex items-center gap-2.5 py-2">
                        <Checkbox
                          checked={t.completed}
                          onChange={() => toggleHomeTask(t.id)}
                          ariaLabel={t.title}
                        />
                        <span
                          className={cn(
                            "text-[12.5px]",
                            t.completed
                              ? "line-through text-[#6E6E6E]"
                              : "text-[#EBEBEB]"
                          )}
                        >
                          {t.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Reminders section */}
            <section className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setRemindersOpen((v) => !v)}
                  className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#9B9A97]"
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>Reminders ({reminders.length})</span>
                  {remindersOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setAddingReminder((v) => !v)}
                  className="text-[11.5px] font-medium text-[#529CCA] hover:underline"
                >
                  + Add
                </button>
              </div>

              {remindersOpen && (
                <div className="mt-3 space-y-2">
                  {addingReminder && (
                    <form
                      onSubmit={handleAddReminder}
                      className="flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-[#191919] p-2.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={remTitle}
                        onChange={(e) => setRemTitle(e.target.value)}
                        placeholder="Reminder label..."
                        className="h-8 min-w-[140px] flex-1 bg-transparent px-1 text-[12px] text-[#EBEBEB] outline-none"
                      />
                      <input
                        type="text"
                        value={remTime}
                        onChange={(e) => setRemTime(e.target.value)}
                        className="h-8 w-24 rounded border border-white/10 bg-[#202020] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                      />
                      <button
                        type="submit"
                        className="h-8 rounded bg-[#2383E2] px-3 text-[11.5px] font-medium text-white"
                      >
                        Save
                      </button>
                    </form>
                  )}

                  {reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="group flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#191919] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#262626] text-[#9B9A97]">
                          <Bell className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="text-[12.5px] font-medium text-[#EBEBEB]">
                            {rem.title}
                          </p>
                          <p className="text-[11px] text-[#6E6E6E]">{rem.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => deleteReminder(rem.id)}
                          aria-label="Delete reminder"
                          className="hidden rounded p-1 text-[#6E6E6E] hover:text-[#E06C65] group-hover:inline-flex"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={rem.enabled}
                          onClick={() => toggleReminder(rem.id)}
                          className={cn(
                            "relative h-[18px] w-8 rounded-full transition-colors",
                            rem.enabled ? "bg-[#2383E2]" : "bg-[#4B4B4B]"
                          )}
                        >
                          <span
                            className={cn(
                              "absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-transform",
                              rem.enabled ? "left-[16px]" : "left-[2px]"
                            )}
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Rail: Progress Ring, Level/XP, 2x2 Stats, Daily Tip */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0">
                  <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r={radius}
                      fill="none"
                      stroke="rgba(128,128,128,0.22)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r={radius}
                      fill="none"
                      stroke="#2383E2"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[15px] font-bold text-[#EBEBEB]">
                    {pct}%
                  </span>
                </div>

                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#9B9A97]">
                    Today&apos;s Progress {completedCount}/{habits.length}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-[#9B9A97]">
                    {pct === 100
                      ? "All habits complete!"
                      : pct > 0
                      ? "Keep the momentum going."
                      : "Start with your easiest habit."}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-white/[0.06] pt-3.5">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#EBEBEB]">
                    <Zap className="h-3.5 w-3.5 text-[#D99B43]" />
                    Level {levelInfo.level}
                  </span>
                  <span className="text-[#9B9A97]">
                    {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
                  <div
                    className="h-full rounded-full bg-[#2383E2] transition-all duration-300"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#6E6E6E]">
                  <span>{levelInfo.progressPct}% to next level</span>
                  <span className="text-[#4DAB78]">↑ {xp} total</span>
                </div>
              </div>
            </div>

            {/* 2x2 KPI Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-3.5">
                <Flame className="h-4 w-4 text-[#D99B43] mb-2" />
                <p className="text-[18px] font-bold text-[#EBEBEB]">{currentStreak}d</p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#6E6E6E]">
                  Streak
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-3.5">
                <CheckCircle2 className="h-4 w-4 text-[#4DAB78] mb-2" />
                <p className="text-[18px] font-bold text-[#EBEBEB]">{habits.length}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#6E6E6E]">
                  Habits
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-3.5">
                <Trophy className="h-4 w-4 text-[#A78BFA] mb-2" />
                <p className="text-[18px] font-bold text-[#EBEBEB]">{bestStreak}d</p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#6E6E6E]">
                  Best
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-3.5">
                <Zap className="h-4 w-4 text-[#529CCA] mb-2" />
                <p className="text-[18px] font-bold text-[#EBEBEB]">{levelInfo.level}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#6E6E6E]">
                  Level
                </p>
              </div>
            </div>

            {/* Daily Tip */}
            <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
              <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#9B9A97]">
                <Lightbulb className="h-3.5 w-3.5 text-[#D99B43]" />
                Daily Tip
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#C8C7C4]">
                {tip}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
