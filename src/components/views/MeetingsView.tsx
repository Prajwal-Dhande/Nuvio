"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  CheckSquare,
  Mic,
  MicOff,
  Plus,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { MeetingActionItem, TranscriptEntry } from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { SemanticTag } from "@/components/ui/StatusPill";
import { cn, formatHeaderDate, formatTimer } from "@/lib/utils";

const SPEAKER_BADGE: Record<TranscriptEntry["badgeColor"], string> = {
  blue: "bg-[#1D2D3E] text-[#6CB4EE]",
  emerald: "bg-[#1C3829] text-[#57C289]",
  amber: "bg-[#3B2E1E] text-[#E6AE58]",
  purple: "bg-[#2D243B] text-[#B399FA]",
  coral: "bg-[#3D2222] text-[#E07A73]",
};

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded bg-[#5E4A16] px-0.5 text-[#FCE8A6]">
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
  const auth = useWorkspaceStore((s) => s.auth);
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const projects = useWorkspaceStore((s) => s.projects);
  const meetingActions = useWorkspaceStore((s) => s.meetingActions);
  const discussionNotes = useWorkspaceStore((s) => s.discussionNotes);
  const transcript = useWorkspaceStore((s) => s.transcript);

  const toggleMeetingAction = useWorkspaceStore((s) => s.toggleMeetingAction);
  const addMeetingAction = useWorkspaceStore((s) => s.addMeetingAction);
  const deleteMeetingAction = useWorkspaceStore((s) => s.deleteMeetingAction);
  const addDiscussionNote = useWorkspaceStore((s) => s.addDiscussionNote);
  const deleteDiscussionNote = useWorkspaceStore((s) => s.deleteDiscussionNote);
  const addTranscriptEntry = useWorkspaceStore((s) => s.addTranscriptEntry);
  const clearTranscript = useWorkspaceStore((s) => s.clearTranscript);
  const addPlatformTask = useWorkspaceStore((s) => s.addPlatformTask);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [meetingTitle, setMeetingTitle] = useState("Team Meeting");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [interimText, setInterimText] = useState("");
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const elapsedRef = useRef(0);
  const shouldKeepRecordingRef = useRef(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [manualLine, setManualLine] = useState("");
  const [addingAction, setAddingAction] = useState(false);
  const [newActionText, setNewActionText] = useState("");
  const [newActionOwner, setNewActionOwner] = useState(
    () => teamMembers.find((m) => m.role !== "Admin")?.name ?? auth.user.name
  );
  const [newActionTeam, setNewActionTeam] = useState<MeetingActionItem["team"]>("Product");
  const [addingNote, setAddingNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [mobileTab, setMobileTab] = useState<"summary" | "transcript">("summary");
  const [transcriptQuestion, setTranscriptQuestion] = useState("");
  const [transcriptAnswer, setTranscriptAnswer] = useState<string | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      shouldKeepRecordingRef.current = false;
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  const completedCount = meetingActions.filter((a) => a.completed).length;
  const openCount = meetingActions.length - completedCount;
  const isAdmin = auth.role === "admin";
  const dateLabel = formatHeaderDate(new Date());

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

  function startRecording() {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechSupported(false);
      setIsRecording(true);
      pushToast("Timer started — type live transcript lines below (Speech API needs Chrome/Edge).");
      return;
    }

    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const chunk = event.results[i][0].transcript.trim();
          if (event.results[i].isFinal) {
            if (chunk) {
              addTranscriptEntry({
                timestamp: formatTimer(elapsedRef.current),
                speaker: auth.user.name,
                role: auth.user.role,
                badgeColor: isAdmin ? "blue" : "emerald",
                text: chunk,
              });
            }
          } else {
            interim += `${chunk} `;
          }
        }
        setInterimText(interim.trim());
      };

      rec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          shouldKeepRecordingRef.current = false;
          setIsRecording(false);
          pushToast("Microphone permission denied — allow mic access or type notes manually.");
        }
      };

      rec.onend = () => {
        if (shouldKeepRecordingRef.current) {
          try {
            rec.start();
          } catch {
            // ignore restart timing error
          }
        }
      };

      recognitionRef.current = rec;
      shouldKeepRecordingRef.current = true;
      rec.start();
      setIsRecording(true);
      pushToast("Live transcription started — speak into your microphone.");
    } catch {
      pushToast("Could not start microphone transcription.");
    }
  }

  function stopRecording() {
    shouldKeepRecordingRef.current = false;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setInterimText("");
    setIsRecording(false);
    pushToast(`Recording stopped (${formatTimer(elapsedSeconds)})`);
  }

  function handleAddManualLine(e: React.FormEvent) {
    e.preventDefault();
    const clean = manualLine.trim();
    if (!clean) return;
    addTranscriptEntry({
      timestamp: formatTimer(elapsedSeconds),
      speaker: auth.user.name,
      role: auth.user.role,
      badgeColor: isAdmin ? "blue" : "emerald",
      text: clean,
    });
    setManualLine("");
  }

  function handleAddAction(e: React.FormEvent) {
    e.preventDefault();
    if (!newActionText.trim()) return;
    addMeetingAction(newActionText, newActionOwner, newActionTeam);
    setNewActionText("");
    setAddingAction(false);
  }

  function handlePromoteToTask(item: MeetingActionItem) {
    const targetMember =
      teamMembers.find(
        (m) => m.role !== "Admin" && m.name.toLowerCase() === item.owner.toLowerCase()
      ) ?? teamMembers.find((m) => m.role !== "Admin");
    if (!targetMember) {
      pushToast("Add a team member in Home first");
      return;
    }
    addPlatformTask({
      title: item.text,
      description: `Created from meeting "${meetingTitle}" (${dateLabel}).`,
      projectId: projects[0]?.id ?? "proj-core",
      priority: "Medium",
      assignees: [targetMember],
    });
    pushToast(`Assigned "${item.text}" to ${targetMember.name}`);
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
    const words = q
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    const matchedTranscript = transcript.filter((entry) =>
      words.some((w) => entry.text.toLowerCase().includes(w) || entry.speaker.toLowerCase().includes(w))
    );
    const matchedNotes = discussionNotes.filter((n) =>
      words.some((w) => n.toLowerCase().includes(w))
    );
    const matchedActions = meetingActions.filter((a) =>
      words.some((w) => a.text.toLowerCase().includes(w) || a.owner.toLowerCase().includes(w))
    );

    if (matchedTranscript.length > 0) {
      const top = matchedTranscript[0];
      setTranscriptAnswer(
        `Match from ${top.speaker} (${top.timestamp}): "${top.text}"${
          matchedTranscript.length > 1
            ? ` (+${matchedTranscript.length - 1} more matching line(s)).`
            : ""
        }`
      );
    } else if (matchedNotes.length > 0) {
      setTranscriptAnswer(`From your Discussion Notes: "${matchedNotes[0]}"`);
    } else if (matchedActions.length > 0) {
      const a = matchedActions[0];
      setTranscriptAnswer(
        `Action item: "${a.text}" (Owner: ${a.owner}, ${a.completed ? "Done" : "Open"}).`
      );
    } else {
      setTranscriptAnswer(
        `No matches found for "${q}". Currently ${transcript.length} transcript line(s), ${discussionNotes.length} note(s), and ${openCount} open action item(s) saved.`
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
          Live Transcript ({transcript.length})
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[1.28fr_1fr]">
        {/* Left Pane: Summary, Action Items, Notes */}
        <div
          className={cn(
            "overflow-y-auto ws-scroll lg:border-r border-white/[0.08] px-4 sm:px-8 py-5 sm:py-6 pb-8",
            mobileTab !== "summary" && "hidden lg:block"
          )}
        >
          <div className="max-w-[680px]">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#E06C65]" />
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                aria-label="Meeting title"
                className="w-full bg-transparent text-[24px] sm:text-[30px] font-bold tracking-[-0.025em] text-[#EBEBEB] outline-none"
              />
            </div>
            <p className="mt-1.5 text-[12.5px] text-[#9B9A97]">
              {dateLabel} • Real-time meeting notes &amp; speech transcript
            </p>

            {/* Real Team Attendees */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="mr-1 inline-flex items-center gap-1.5 text-[#9B9A97]">
                <Users className="h-3.5 w-3.5" />
                {teamMembers.length} Workspace members:
              </span>
              {teamMembers.map((m) => (
                <span
                  key={m.name}
                  className="rounded-md border border-white/[0.06] bg-[#262626] px-2 py-0.5 text-[#C8C7C4]"
                >
                  {m.name} ({m.role})
                </span>
              ))}
            </div>

            {/* Dynamic Live Summary */}
            <section className="mt-6 rounded-xl border border-[#343B59] bg-[#1D2030] p-4">
              <h2 className="flex items-center gap-2 text-[13px] font-semibold text-[#C8CEFA]">
                <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
                Live Summary
              </h2>
              {transcript.length === 0 &&
              discussionNotes.length === 0 &&
              meetingActions.length === 0 ? (
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#D8DDF0]">
                  Start recording or add notes and action items below — your live meeting summary updates automatically from real session data.
                </p>
              ) : (
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-[12.5px] leading-relaxed text-[#D8DDF0]">
                  <li>
                    <strong className="font-semibold text-white">Transcript:</strong>{" "}
                    {transcript.length} recorded line(s){" "}
                    {transcript.length > 0 &&
                      `(latest from ${transcript[transcript.length - 1].speaker})`}
                  </li>
                  <li>
                    <strong className="font-semibold text-white">Notes:</strong>{" "}
                    {discussionNotes.length} discussion point(s) captured
                  </li>
                  <li>
                    <strong className="font-semibold text-white">Action Items:</strong>{" "}
                    {completedCount}/{meetingActions.length} completed ({openCount} open)
                  </li>
                </ul>
              )}
            </section>

            {/* Action Items */}
            <section className="mt-6">
              <div className="mb-3 flex items-center gap-2.5">
                <h2 className="flex items-center gap-2 text-[16px] font-bold tracking-tight text-[#EBEBEB]">
                  <CheckSquare className="h-4 w-4 text-[#9B9A97]" />
                  Action Items
                </h2>
                <span className="rounded bg-[#262626] px-2 py-0.5 text-[11px] font-medium text-[#9B9A97] tabular-nums">
                  {completedCount}/{meetingActions.length} completed
                </span>
              </div>

              {meetingActions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/[0.08] py-4 text-center text-[12px] text-[#6E6E6E]">
                  No action items yet. Add one below during or after your call.
                </p>
              ) : (
                <div className="divide-y divide-white/[0.05]">
                  {meetingActions.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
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
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="hidden text-[11px] text-[#9B9A97] sm:inline">
                          {item.owner}
                        </span>
                        <SemanticTag label={item.team} />
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handlePromoteToTask(item)}
                            title="Create real assigned task from this action item"
                            className="rounded border border-white/10 bg-[#242424] px-1.5 py-0.5 text-[10px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
                          >
                            + Task
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteMeetingAction(item.id)}
                          aria-label="Delete action item"
                          className="rounded p-1 text-[#6E6E6E] hover:text-[#E06C65]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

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
                    className="h-8 min-w-[160px] flex-1 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
                  />
                  <select
                    value={newActionOwner}
                    onChange={(e) => setNewActionOwner(e.target.value)}
                    className="h-8 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                  >
                    {teamMembers.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newActionTeam}
                    onChange={(e) =>
                      setNewActionTeam(e.target.value as MeetingActionItem["team"])
                    }
                    className="h-8 rounded bg-[#191919] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Product">Product</option>
                    <option value="Marketing">Marketing</option>
                    <option value="QA">QA</option>
                  </select>
                  <button
                    type="submit"
                    className="h-8 rounded bg-[#2383E2] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#1B72C7]"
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
              {discussionNotes.length === 0 ? (
                <p className="mt-2 text-[12px] text-[#6E6E6E]">
                  No discussion notes yet.
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2 text-[12.5px] leading-relaxed text-[#C8C7C4]">
                  {discussionNotes.map((note, idx) => (
                    <li
                      key={`${idx}-${note.slice(0, 12)}`}
                      className="flex items-start justify-between gap-2 rounded-md border border-white/[0.05] bg-[#202020] px-3 py-2"
                    >
                      <span>{note}</span>
                      <button
                        type="button"
                        onClick={() => deleteDiscussionNote(idx)}
                        aria-label="Delete note"
                        className="shrink-0 text-[#6E6E6E] hover:text-[#E06C65]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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

        {/* Right Pane: Real Live Transcript */}
        <div
          className={cn(
            "flex flex-col overflow-hidden bg-[#1D1D1D]",
            mobileTab !== "transcript" && "hidden lg:flex"
          )}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-[13.5px] font-semibold text-[#EBEBEB] whitespace-nowrap">
                Live Transcript
              </h2>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap tabular-nums",
                  isRecording
                    ? "bg-[#3D2222] text-[#E06C65]"
                    : "bg-[#2A2A2A] text-[#9B9A97]"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isRecording ? "bg-[#E06C65] ws-live-dot" : "bg-[#6E6E6E]"
                  )}
                />
                {isRecording ? `REC ${formatTimer(elapsedSeconds)}` : formatTimer(elapsedSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex h-7 w-[135px] sm:w-[155px] items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#161616] px-2">
                <Search className="h-3 w-3 text-[#6E6E6E]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full bg-transparent text-[11px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
                />
              </div>
              {transcript.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearTranscript();
                    pushToast("Transcript cleared");
                  }}
                  title="Clear transcript"
                  aria-label="Clear transcript"
                  className="rounded p-1 text-[#6E6E6E] hover:bg-[#3D2222] hover:text-[#E06C65]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Real Recording Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#191919] px-4 py-3">
            <div className="flex items-center gap-2 text-[11.5px] text-[#9B9A97]">
              {isRecording ? (
                <Mic className="h-4 w-4 text-[#E06C65]" />
              ) : (
                <MicOff className="h-4 w-4 text-[#6E6E6E]" />
              )}
              <span>
                {isRecording
                  ? speechSupported
                    ? "Listening to microphone..."
                    : "Recording timer running (manual notes)"
                  : speechSupported
                  ? "Ready to transcribe with your microphone"
                  : "Browser speech API unavailable — add lines manually"}
              </span>
            </div>

            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E06C65] px-3 text-[11.5px] font-semibold text-white hover:opacity-90"
              >
                <Square className="h-3 w-3" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[11.5px] font-semibold text-white hover:bg-[#1B72C7]"
              >
                <Mic className="h-3.5 w-3.5" />
                Start Recording
              </button>
            )}
          </div>

          {/* Transcript Feed */}
          <div className="flex-1 overflow-y-auto ws-scroll px-4 py-4 space-y-4">
            {interimText && (
              <div className="rounded-md border border-dashed border-[#2383E2]/50 bg-[#1D2D3E]/20 px-3 py-2 text-[12px] italic text-[#9B9A97]">
                Listening: {interimText}
              </div>
            )}

            {filteredTranscript.length === 0 ? (
              <div className="py-12 text-center text-[12.5px] text-[#6E6E6E]">
                {transcript.length === 0
                  ? "No transcript yet. Click Start Recording or add a timestamped line below."
                  : `No transcript entries match "${searchQuery}".`}
              </div>
            ) : (
              filteredTranscript.map((entry) => (
                <div key={entry.id} className="grid grid-cols-[54px_1fr] gap-2.5">
                  <span className="pt-0.5 font-mono text-[10.5px] text-[#6E6E6E] tabular-nums">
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

          {/* Manual timestamped transcript line */}
          <form
            onSubmit={handleAddManualLine}
            className="flex items-center gap-2 border-t border-white/[0.08] bg-[#202020] px-3.5 py-2.5"
          >
            <input
              type="text"
              value={manualLine}
              onChange={(e) => setManualLine(e.target.value)}
              placeholder={`Add line as ${auth.user.name}...`}
              className="h-8 flex-1 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:border-[#2383E2]"
            />
            <button
              type="submit"
              className="h-8 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#EBEBEB] hover:bg-[#2F2F2F]"
            >
              Log
            </button>
          </form>

          {/* Inline AI Answer Card */}
          {transcriptAnswer && (
            <div className="mx-3.5 mt-2 rounded-lg border border-[#343B59] bg-[#1D2030] p-3 text-[11.5px] text-[#DCE0F8]">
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

          {/* Ask AI about transcript */}
          <div className="shrink-0 p-3.5 pt-2">
            <form
              onSubmit={handleAskTranscript}
              className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-[#242424] pl-1.5 pr-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5F5F4] text-[#111111]">
                <Sparkles className="h-3 w-3" />
              </span>
              <input
                type="text"
                value={transcriptQuestion}
                onChange={(e) => setTranscriptQuestion(e.target.value)}
                placeholder="Search or ask about transcript..."
                className="flex-1 bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
              {transcriptQuestion.trim() && (
                <button
                  type="submit"
                  aria-label="Ask AI"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2383E2] text-white"
                >
                  <Send className="h-3 w-3" />
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
