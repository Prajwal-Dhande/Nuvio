"use client";

import { useState } from "react";
import { Plus, Target, Trash2, X } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { GoalItem } from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { toDateKey } from "@/lib/productivity";
import { cn } from "@/lib/utils";

const ACCENT_BAR: Record<GoalItem["accent"], string> = {
  blue: "bg-[#2383E2]",
  emerald: "bg-[#3B9C73]",
  amber: "bg-[#D99B43]",
  purple: "bg-[#9E7BE8]",
};

export function GoalsView() {
  const goals = useWorkspaceStore((s) => s.goals);
  const habits = useWorkspaceStore((s) => s.habits);
  const habitLogs = useWorkspaceStore((s) => s.habitLogs);
  const addGoal = useWorkspaceStore((s) => s.addGoal);
  const deleteGoal = useWorkspaceStore((s) => s.deleteGoal);
  const toggleHabitForDate = useWorkspaceStore((s) => s.toggleHabitForDate);

  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("Mar 31, 2027");
  const [accent, setAccent] = useState<GoalItem["accent"]>("blue");

  const todayKey = toDateKey();
  const completedToday = habitLogs[todayKey] ?? [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({ title, description, targetDate, accent });
    setTitle("");
    setDescription("");
    setCreating(false);
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-5 sm:px-10 py-8 pb-24">
      <div className="mx-auto max-w-[960px]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
              Goals
            </h1>
            <p className="mt-1 text-[13.5px] text-[#9B9A97]">
              Group habits under bigger objectives to track meaningful progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12.5px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            New goal
          </button>
        </div>

        {creating && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-xl border border-white/10 bg-[#242424] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#EBEBEB]">
                Create a goal
              </span>
              <button
                type="button"
                onClick={() => setCreating(false)}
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
              placeholder='e.g., "Get fit" or "Launch v2.0"'
              className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-3 text-[13px] text-[#EBEBEB] outline-none focus:border-[#2383E2]"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-3 text-[12.5px] text-[#EBEBEB] outline-none"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                placeholder="Target date"
                className="h-8 w-36 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] outline-none"
              />
              <select
                value={accent}
                onChange={(e) => setAccent(e.target.value as GoalItem["accent"])}
                className="h-8 rounded-md border border-white/10 bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
              >
                <option value="blue">Cobalt Blue</option>
                <option value="emerald">Emerald</option>
                <option value="amber">Amber</option>
                <option value="purple">Purple</option>
              </select>
              <button
                type="submit"
                className="ml-auto h-8 rounded-md bg-[#2383E2] px-4 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
              >
                Save goal
              </button>
            </div>
          </form>
        )}

        {goals.length === 0 ? (
          <div className="mt-12 rounded-xl border border-dashed border-white/10 bg-[#202020] py-16 px-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#242424]">
              <Target className="h-5 w-5 text-[#E06C65]" />
            </div>
            <p className="text-[15px] font-semibold text-[#EBEBEB]">No goals yet</p>
            <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-[#9B9A97]">
              Create goals like &ldquo;Get fit&rdquo; and link your daily habits under them to track big-picture progress.
            </p>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2383E2] px-4 text-[12.5px] font-medium text-white hover:bg-[#1B72C7]"
            >
              <Plus className="h-4 w-4" />
              Create your first goal
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            {goals.map((goal) => {
              const linked = habits.filter((h) => h.goalId === goal.id);
              const doneCount = linked.filter((h) =>
                completedToday.includes(h.id)
              ).length;
              const pct =
                linked.length > 0
                  ? Math.round((doneCount / linked.length) * 100)
                  : 0;

              return (
                <div
                  key={goal.id}
                  className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#202020]"
                >
                  <div className={cn("h-1.5 w-full", ACCENT_BAR[goal.accent])} />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-[15px] font-semibold text-[#EBEBEB]">
                          {goal.title}
                        </h2>
                        <p className="mt-1 text-[12px] text-[#9B9A97]">
                          {goal.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteGoal(goal.id)}
                        aria-label="Delete goal"
                        className="hidden rounded p-1 text-[#6E6E6E] hover:text-[#E06C65] group-hover:inline-flex"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] text-[#9B9A97]">
                        <span>
                          {doneCount}/{linked.length} habits done today
                        </span>
                        <span className="font-medium text-[#EBEBEB]">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#2F2F2F]">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            ACCENT_BAR[goal.accent]
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {linked.length > 0 ? (
                      <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3">
                        {linked.map((hab) => {
                          const done = completedToday.includes(hab.id);
                          return (
                            <div key={hab.id} className="flex items-center gap-2.5">
                              <Checkbox
                                checked={done}
                                onChange={() =>
                                  toggleHabitForDate(hab.id, todayKey)
                                }
                                ariaLabel={hab.title}
                              />
                              <span
                                className={cn(
                                  "text-[12.5px]",
                                  done
                                    ? "line-through text-[#6E6E6E]"
                                    : "text-[#EBEBEB]"
                                )}
                              >
                                {hab.title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11.5px] text-[#6E6E6E]">
                        No habits linked yet — link one from the Habits view.
                      </p>
                    )}

                    <p className="mt-3 text-[11px] text-[#6E6E6E]">
                      Target: {goal.targetDate}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
