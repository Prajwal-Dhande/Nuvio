"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AudioLines,
  Calendar,
  CheckSquare,
  Mic,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { MeetingActionItem } from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { SemanticTag } from "@/components/ui/StatusPill";
import { cn, formatTimer } from "@/lib/utils";

const SPEAKER_BADGE: Record<
  "blue" | "emerald" | "amber" | "purple" | "coral",
  string
> = {
  blue: "bg-[#1D2D3E] text-[#6CB4EE]",
  emerald: "bg-[#1C3829] text-[#57C289]",
  amber: "bg-[#3B2E1E] text-[#E6AE58]",
  purple: "bg-[#2D243B] text-[#B399FA]",
  coral: "bg-[#3D2222] text-[#E07A73]",
};

const WAVE_HEIGHTS = [
  18, 28, 42, 24, 52, 68, 36, 22, 46, 74, 56, 30, 44, 86, 62, 34, 48, 72, 94,
  54, 32, 64, 82, 46, 28, 60, 76, 38, 24, 50, 70, 88, 42, 30, 58, 66, 34, 44,
  74, 50, 28, 36, 48, 24, 38, 22, 18, 26,
];

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-[#5E4A16] px-0.5 text-[#FCE8A6]"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function MeetingsView() {
  const meetingActions = useWorkspaceStore((s) => s.meetingActions);
  const discussionNotes = useWorkspaceStore((s) => s.discussionNotes);
  const transcript = useWorkspaceStore((s) => s.transcript);
  const toggleMeetingAction = useWorkspaceStore((s) => s.toggleMeetingAction);
  const addMeetingAction = useWorkspaceStore((s) => s.addMeetingAction);
  const addDiscussionNote = useWorkspaceStore((s) => s.addDiscussionNote);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(32 * 60 + 14); // 00:32:14
  const [searchQuery, setSearchQuery] = useState("");
  const [addingAction, setAddingAction] = useState(false);
  const [newActionText, setNewActionText] = useState("");
  const [newActionOwner, setNewActionOwner] = useState("Prajwal D.");
  const [newActionTeam, setNewActionTeam] = useState<MeetingActionItem["team"]>("Product");
  const [addingNote, setAddingNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [mobileTab, setMobileTab] = useState<"summary" | "transcript">("summary");
  const [transcriptQuestion, setTranscriptQuestion] = useState("");
  const [transcriptAnswer, setTranscriptAnswer] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => (s < 45 * 60 ? s + 1 : s));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const completedCount = meetingActions.filter((a) => a.completed).length;

  const filteredTranscript = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transcript;
    return transcript.filter(
      (entry) =>
        entry.text.toLowerCase().includes(q) ||
        entry.speaker.toLowerCase().includes(q) ||
        entry.role.toLowerCase().includes(q)
    );
  }, [transcript, searchQuery]);

  function handleAddAction(e: React.FormEvent) {
    e.preventDefault();
    if (!newActionText.trim()) return;
    addMeetingAction(newActionText, newActionOwner, newActionTeam);
    setNewActionText("");
    setAddingAction(false);
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    addDiscussionNote(newNoteText);
    setNewNoteText("");
    setAddingNote(false);
  }

  function handleAskTranscript(e: React.FormEvent) {
    e.preventDefault();
    const q = transcriptQuestion.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (lower.includes("latency") || lower.includes("priya") || lower.includes("pipeline")) {
      setTranscriptAnswer(
        "Priya S. (00:13:05) confirmed multi-speaker separation is fully integrated with sub-second voice-to-text latency and smooth audio chunk processing."
      );
    } else if (lower.includes("qa") || lower.includes("sarah") || lower.includes("staging")) {
      setTranscriptAnswer(
        "Sarah T. (00:14:48) noted desktop testing looks solid and requested a final staging build by tomorrow for mobile integration regression tests."
      );
    } else {
      const open = meetingActions.filter((a) => !a.completed).length;
      setTranscriptAnswer(
        `Summary for "${q}": Multi-speaker transcription is deployed in staging, the split-pane Meeting Hub UI is ready for review, and ${open} action item(s) remain open across Marketing and QA.`
      );
    }
    setTranscriptQuestion("");
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#191919]">
      {/* Mobile Summary / Transcript Tab Switcher */}
      <div className="flex shrink-0 items-center border-b border-white/[0.08] bg-[#202020] px-4 py-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("summary")}
          className={cn(
            "flex-1 rounded-md py-1.5 text-[12px] font-medium transition-colors",
            mobileTab === "summary"
              ? "bg-[#2F2F2F] text-[#EBEBEB]"
              : "text-[#9B9A97]"
          )}
        >
          Summary &amp; Actions
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("transcript")}
          className={cn(
            "flex-1 rounded-md py-1.5 text-[12px] font-medium transition-colors",
            mobileTab === "transcript"
              ? "bg-[#2F2F2F] text-[#EBEBEB]"
              : "text-[#9B9A97]"
          )}
        >
          Live Transcript
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[1.28fr_1fr]">
        {/* Left Pane: Summary, Action Items, Notes */}
        <div
          className={cn(
            "overflow-y-auto ws-scroll lg:border-r border-white/[0.08] px-5 sm:px-8 py-6 pb-20 lg:pb-16",
            mobileTab !== "summary" && "hidden lg:block"
          )}
        >
        <div className="max-w-[680px]">
          <h1 className="flex items-center gap-2.5 text-[28px] sm:text-[31px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
            <Calendar className="h-6 w-6 text-[#E06C65]" />
            Weekly Product Sync
          </h1>
          <p className="mt-1.5 text-[12.5px] text-[#9B9A97]">
            Thursday, Dec 31, 2026 • 10:00 AM – 10:45 AM • 45 min
          </p>

          {/* Attendee tags */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#9B9A97] mr-1">
              <Users className="h-3.5 w-3.5" />
              6 Attendees:
            </span>
            {[
              "Alex M. (Product)",
              "Priya S. (Engineering)",
              "Dan K. (Design)",
              "Sarah T. (QA)",
              "Liam W. (Marketing)",
              "+1",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#262626] px-2 py-0.5 text-[#C8C7C4] border border-white/[0.06]"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Indigo-tinted AI Summary card */}
          <section className="mt-6 rounded-xl border border-[#343B59] bg-[#1D2030] p-4">
            <h2 className="flex items-center gap-2 text-[13px] font-semibold text-[#C8CEFA]">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
              AI Summary
            </h2>
            <ul className="mt-2.5 space-y-2 pl-4 text-[12.5px] leading-relaxed text-[#D8DDF0] list-disc">
              <li>
                <strong className="font-semibold text-white">Q4 Milestone:</strong>{" "}
                Core transcription pipeline and meeting hub UI fully deployed in staging.
              </li>
              <li>
                <strong className="font-semibold text-white">Key Discussion:</strong>{" "}
                Multi-speaker voice separation latency verified below 250ms.
              </li>
              <li>
                <strong className="font-semibold text-white">Next Sprint:</strong>{" "}
                Dan to deliver mobile prototype specs; Sarah to begin regression testing.
              </li>
              <li>
                <strong className="font-semibold text-white">Action Items:</strong>{" "}
                {meetingActions.length} tasks assigned to team members below.
              </li>
            </ul>
          </section>

          {/* Action Items */}
          <section className="mt-6">
            <div className="mb-3 flex items-center gap-2.5">
              <h2 className="flex items-center gap-2 text-[16px] font-bold tracking-tight text-[#EBEBEB]">
                <CheckSquare className="h-4 w-4 text-[#9B9A97]" />
                Action Items
              </h2>
              <span className="rounded bg-[#262626] px-2 py-0.5 text-[11px] font-medium text-[#9B9A97]">
                {completedCount}/{meetingActions.length} completed
              </span>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {meetingActions.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Checkbox
                      checked={item.completed}
                      onChange={() => toggleMeetingAction(item.id)}
                      ariaLabel={item.text}
                    />
                    <span
                      className={cn(
                        "truncate text-[12.5px]",
                        item.completed
                          ? "line-through text-[#6E6E6E]"
                          : "text-[#EBEBEB]"
                      )}
                    >
                      {item.text}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden sm:inline text-[11px] text-[#9B9A97]">
                      {item.owner}
                    </span>
                    <SemanticTag label={item.team} />
                  </div>
                </div>
              ))}
            </div>

            {addingAction ? (
              <form
                onSubmit={handleAddAction}
                className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#202020] p-2"
              >
                <input
                  type="text"
                  autoFocus
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  placeholder="Action item description..."
                  className="h-7 min-w-[160px] flex-1 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
                />
                <input
                  type="text"
                  value={newActionOwner}
                  onChange={(e) => setNewActionOwner(e.target.value)}
                  className="h-7 w-24 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                />
                <select
                  value={newActionTeam}
                  onChange={(e) =>
                    setNewActionTeam(e.target.value as MeetingActionItem["team"])
                  }
                  className="h-7 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Design">Design</option>
                  <option value="Product">Product</option>
                  <option value="Marketing">Marketing</option>
                  <option value="QA">QA</option>
                </select>
                <button
                  type="submit"
                  className="h-7 rounded bg-[#2383E2] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingAction(false)}
                  className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingAction(true)}
                className="mt-2 inline-flex items-center gap-1.5 rounded px-1 py-1 text-[12px] text-[#6E6E6E] hover:bg-[#242424] hover:text-[#EBEBEB]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add action item
              </button>
            )}
          </section>

          {/* Discussion Notes */}
          <section className="mt-7">
            <h2 className="text-[16px] font-bold tracking-tight text-[#EBEBEB]">
              Discussion Notes
            </h2>
            <ul className="mt-2.5 space-y-2 pl-4 text-[12.5px] leading-relaxed text-[#C8C7C4] list-disc">
              {discussionNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
            {addingNote ? (
              <form onSubmit={handleAddNote} className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Add discussion note..."
                  className="h-8 flex-1 rounded-md border border-white/10 bg-[#202020] px-2.5 text-[12px] text-[#EBEBEB] outline-none"
                />
                <button
                  type="submit"
                  className="h-8 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setAddingNote(false)}
                  className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingNote(true)}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded px-1 py-1 text-[12px] text-[#6E6E6E] hover:bg-[#242424] hover:text-[#EBEBEB]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add note
              </button>
            )}
          </section>
        </div>
      </div>

      {/* Right Pane: Live Transcript */}
      <div
        className={cn(
          "flex flex-col overflow-hidden bg-[#1D1D1D]",
          mobileTab !== "transcript" && "hidden lg:flex"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[13.5px] font-semibold text-[#EBEBEB] whitespace-nowrap">
              Live Transcript
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3D2222] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#E06C65] whitespace-nowrap">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full bg-[#E06C65]",
                  isPlaying && "ws-live-dot"
                )}
              />
              LIVE {formatTimer(elapsedSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <AudioLines className="hidden sm:block h-3.5 w-3.5 text-[#9B9A97]" />
            <div className="flex h-7 w-[140px] sm:w-[165px] items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#161616] px-2">
              <Search className="h-3 w-3 text-[#6E6E6E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search transcript"
                className="w-full bg-transparent text-[11px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => pushToast("Audio source: Studio Mic (Stereo)")}
              aria-label="Transcript settings"
              className="rounded p-1 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Audio Waveform Visualizer */}
        <div className="border-b border-white/[0.08] bg-[#191919] px-4 py-3.5">
          <div className="flex h-11 items-center justify-between gap-[3px]">
            {WAVE_HEIGHTS.map((h, i) => {
              const pastPlayhead = i < 24;
              return (
                <span
                  key={i}
                  style={{
                    height: `${Math.max(18, h)}%`,
                    animationDelay: `${(i % 7) * 0.12}s`,
                  }}
                  className={cn(
                    "w-[2.5px] flex-1 max-w-[4px] rounded-full transition-colors",
                    pastPlayhead ? "bg-[#D4D4D4]" : "bg-[#4A4A4A]",
                    isPlaying && pastPlayhead && "ws-wave-active"
                  )}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#9B9A97]">
            <span className="font-mono">
              {formatTimer(elapsedSeconds)} / 00:45:00
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? "Pause live transcript" : "Resume live transcript"}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2A2A2A] text-[#EBEBEB] hover:bg-[#383838]"
              >
                {isPlaying ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                className="rounded p-1 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#E06C65]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <Mic className="h-3.5 w-3.5 text-[#4DAB78]" />
            </div>
          </div>
        </div>

        {/* Transcript Entries */}
        <div className="flex-1 overflow-y-auto ws-scroll px-4 py-4 space-y-4">
          {filteredTranscript.length === 0 ? (
            <div className="py-12 text-center text-[12.5px] text-[#6E6E6E]">
              No transcript entries match &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            filteredTranscript.map((entry) => (
              <div key={entry.id} className="grid grid-cols-[54px_1fr] gap-2.5">
                <span className="pt-0.5 font-mono text-[10.5px] text-[#6E6E6E]">
                  {entry.timestamp}
                </span>
                <div>
                  <span
                    className={cn(
                      "inline-flex rounded px-1.5 py-0.5 text-[10.5px] font-medium",
                      SPEAKER_BADGE[entry.badgeColor]
                    )}
                  >
                    {entry.speaker} - {entry.role}
                  </span>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#D0CFCB]">
                    {highlightMatch(entry.text, searchQuery)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Inline AI Answer Card */}
        {transcriptAnswer && (
          <div className="mx-4 mb-2 rounded-lg border border-[#343B59] bg-[#1D2030] p-3 text-[11.5px] text-[#DCE0F8]">
            <div className="mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-[#C8CEFA]">
                <Sparkles className="h-3 w-3 text-[#A78BFA]" />
                Nuvio AI
              </span>
              <button
                type="button"
                onClick={() => setTranscriptAnswer(null)}
                className="text-[#9B9A97] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <p className="leading-relaxed">{transcriptAnswer}</p>
          </div>
        )}

        {/* Bottom Ask AI about transcript input */}
        <div className="shrink-0 p-3.5 pt-1.5">
          <form
            onSubmit={handleAskTranscript}
            className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#242424] pl-1.5 pr-3 shadow-lg"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5F5F4] text-[#111111]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <input
              type="text"
              value={transcriptQuestion}
              onChange={(e) => setTranscriptQuestion(e.target.value)}
              placeholder="Ask Nuvio AI about transcript..."
              className="flex-1 bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
            />
            {transcriptQuestion.trim() ? (
              <button
                type="submit"
                aria-label="Ask AI"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2383E2] text-white"
              >
                <Send className="h-3 w-3" />
              </button>
            ) : (
              <span className="text-[10.5px] text-[#6E6E6E]">Ctrl+J</span>
            )}
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}
