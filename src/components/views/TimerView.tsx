"use client";

import { useEffect, useState } from "react";
import { Check, Pause, Play, RotateCcw, Timer as TimerIcon } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "focus", label: "Focus", minutes: 25 },
  { id: "short", label: "Short Break", minutes: 5 },
  { id: "long", label: "Long Break", minutes: 15 },
] as const;

export function TimerView() {
  const focusSessions = useWorkspaceStore((s) => s.focusSessions);
  const logFocusSession = useWorkspaceStore((s) => s.logFocusSession);

  const [modeId, setModeId] = useState<(typeof MODES)[number]["id"]>("focus");
  const [label, setLabel] = useState("Deep work sprint");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const currentMode = MODES.find((m) => m.id === modeId) ?? MODES[0];
  const totalSeconds = currentMode.minutes * 60;
  const progress = 1 - secondsLeft / totalSeconds;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (modeId === "focus") {
            logFocusSession(label, currentMode.minutes);
          }
          return totalSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, modeId, label, currentMode.minutes, totalSeconds, logFocusSession]);

  function switchMode(next: (typeof MODES)[number]) {
    setRunning(false);
    setModeId(next.id);
    setSecondsLeft(next.minutes * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - progress * circumference;

  return (
    <div className="h-full overflow-y-auto ws-scroll px-5 sm:px-10 py-8 pb-24">
      <div className="mx-auto max-w-[820px]">
        <h1 className="text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
          Focus Timer
        </h1>
        <p className="mt-1 text-[13.5px] text-[#9B9A97]">
          Run distraction-free Pomodoro sprints and earn XP when you finish a block.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr] items-start">
          {/* Timer card */}
          <div className="flex flex-col items-center rounded-xl border border-white/[0.08] bg-[#202020] p-6">
            <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#191919] p-1 text-[12px]">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={cn(
                    "rounded px-3 py-1 transition-colors",
                    modeId === m.id
                      ? "bg-[#2F2F2F] font-medium text-[#EBEBEB]"
                      : "text-[#9B9A97] hover:text-[#EBEBEB]"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="relative my-7 h-52 w-52">
              <svg viewBox="0 0 210 210" className="h-52 w-52 -rotate-90">
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="none"
                  stroke="rgba(128,128,128,0.2)"
                  strokeWidth="8"
                />
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="none"
                  stroke={modeId === "focus" ? "#2383E2" : "#4DAB78"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[42px] font-bold tracking-tight text-[#EBEBEB]">
                  {mm}:{ss}
                </span>
                <span className="mt-1 text-[11px] uppercase tracking-wider text-[#6E6E6E]">
                  {running ? "In session" : currentMode.label}
                </span>
              </div>
            </div>

            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="What are you focusing on?"
              className="mb-4 h-9 w-full max-w-[280px] rounded-md border border-white/10 bg-[#191919] px-3 text-center text-[12.5px] text-[#EBEBEB] outline-none focus:border-[#2383E2]"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2383E2] px-5 text-[13px] font-medium text-white hover:bg-[#1B72C7]"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Start
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(totalSeconds);
                }}
                aria-label="Reset timer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              {modeId === "focus" && (
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    logFocusSession(label, currentMode.minutes);
                    setSecondsLeft(totalSeconds);
                  }}
                  title="Mark session complete & earn XP"
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-3 text-[12px] text-[#4DAB78] hover:bg-[#2F2F2F]"
                >
                  <Check className="h-3.5 w-3.5" />
                  Log
                </button>
              )}
            </div>
          </div>

          {/* Session History */}
          <div className="rounded-xl border border-white/[0.08] bg-[#202020] p-4">
            <h2 className="flex items-center gap-2 text-[12.5px] font-semibold text-[#EBEBEB] pb-3 border-b border-white/[0.06]">
              <TimerIcon className="h-3.5 w-3.5 text-[#529CCA]" />
              Recent Focus Sessions ({focusSessions.length})
            </h2>
            <div className="mt-2 divide-y divide-white/[0.05]">
              {focusSessions.slice(0, 8).map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-[#EBEBEB]">
                      {s.label}
                    </p>
                    <p className="text-[11px] text-[#6E6E6E]">{s.completedAt}</p>
                  </div>
                  <span className="shrink-0 rounded bg-[#1D2D3E] px-2 py-0.5 text-[11px] font-medium text-[#529CCA]">
                    {s.minutes}m
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
