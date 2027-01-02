"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Calendar,
  CheckSquare,
  FilePlus2,
  FileText,
  Flame,
  HardDrive,
  Home,
  Library,
  MessageSquare,
  Mic,
  Search,
  Shield,
  Sparkles,
  Target,
  Timer,
  Users,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  meta: string;
  group: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const auth = useWorkspaceStore((s) => s.auth);
  const open = useWorkspaceStore((s) => s.commandPaletteOpen);
  const setOpen = useWorkspaceStore((s) => s.setCommandPaletteOpen);
  const pages = useWorkspaceStore((s) => s.pages);
  const homeTasks = useWorkspaceStore((s) => s.homeTasks);
  const libraryItems = useWorkspaceStore((s) => s.libraryItems);
  const calendarEvents = useWorkspaceStore((s) => s.calendarEvents);
  const platformTasks = useWorkspaceStore((s) => s.platformTasks);
  const setView = useWorkspaceStore((s) => s.setView);
  const createPage = useWorkspaceStore((s) => s.createPage);
  const setSelectedEventId = useWorkspaceStore((s) => s.setSelectedEventId);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const setBackupModalOpen = useWorkspaceStore((s) => s.setBackupModalOpen);

  const isAdmin = auth.role === "admin";

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const quick: CommandItem[] = [
      {
        id: "act-home",
        label: "Home Dashboard",
        meta: "Jump to view",
        group: "Quick Actions",
        icon: <Home className="h-4 w-4 text-[#9B9A97]" />,
        run: () => setView("home"),
      },
      {
        id: "act-newpage",
        label: "Create new page",
        meta: "Block editor",
        group: "Quick Actions",
        icon: <FilePlus2 className="h-4 w-4 text-[#529CCA]" />,
        run: () => createPage("Untitled Note", "📄"),
      },
      {
        id: "act-chat",
        label: "New Nuvio AI chat",
        meta: "Nuvio AI",
        group: "Quick Actions",
        icon: <Sparkles className="h-4 w-4 text-[#A78BFA]" />,
        run: () => setView("chat"),
      },
      {
        id: "act-library",
        label: "Library & Databases",
        meta: "Table & Board",
        group: "Quick Actions",
        icon: <Library className="h-4 w-4 text-[#4DAB78]" />,
        run: () => setView("library"),
      },
      {
        id: "act-calendar",
        label: "Upcoming events & Calendar",
        meta: "5-Day Week",
        group: "Quick Actions",
        icon: <Calendar className="h-4 w-4 text-[#529CCA]" />,
        run: () => setView("calendar"),
      },
      {
        id: "act-shared",
        label: "Q4 Product Launch",
        meta: "Shared doc",
        group: "Quick Actions",
        icon: <Users className="h-4 w-4 text-[#D99B43]" />,
        run: () => setView("shared"),
      },
      {
        id: "act-meetings",
        label: "Weekly Product Sync — Notetaker",
        meta: "Live Transcript",
        group: "Quick Actions",
        icon: <Mic className="h-4 w-4 text-[#E06C65]" />,
        run: () => setView("meetings"),
      },
      {
        id: "act-habits",
        label: "Habits Tracker",
        meta: "Shortcut: H",
        group: "Focus & Habits",
        icon: <Flame className="h-4 w-4 text-[#D99B43]" />,
        run: () => setView("habits"),
      },
      {
        id: "act-analytics",
        label: "Analytics & Heatmap",
        meta: "Shortcut: A",
        group: "Focus & Habits",
        icon: <BarChart3 className="h-4 w-4 text-[#529CCA]" />,
        run: () => setView("analytics"),
      },
      {
        id: "act-goals",
        label: "Goals & Objectives",
        meta: "Shortcut: G",
        group: "Focus & Habits",
        icon: <Target className="h-4 w-4 text-[#4DAB78]" />,
        run: () => setView("goals"),
      },
      {
        id: "act-timer",
        label: "Focus Timer (Pomodoro)",
        meta: "Shortcut: T",
        group: "Focus & Habits",
        icon: <Timer className="h-4 w-4 text-[#A78BFA]" />,
        run: () => setView("timer"),
      },
      {
        id: "act-tasks-hub",
        label: "Tasks & Projects Hub",
        meta: "Kanban, List, Table, Calendar",
        group: "Quick Actions",
        icon: <CheckSquare className="h-4 w-4 text-[#2383E2]" />,
        run: () => setView("tasks"),
      },
      {
        id: "act-group-chats",
        label: "Task Group Chats",
        meta: "Multi-member task discussions",
        group: "Quick Actions",
        icon: <MessageSquare className="h-4 w-4 text-[#529CCA]" />,
        run: () => setView("group-chats"),
      },
      ...(isAdmin
        ? [
            {
              id: "act-admin",
              label: "Admin & Operations",
              meta: "Assign tasks, Tracker, Workload",
              group: "Quick Actions",
              icon: <Shield className="h-4 w-4 text-[#529CCA]" />,
              run: () => setView("home"),
            },
          ]
        : []),
      {
        id: "act-backup",
        label: "Save / Backup workspace JSON",
        meta: "Local storage",
        group: "Quick Actions",
        icon: <HardDrive className="h-4 w-4 text-[#9B9A97]" />,
        run: () => setBackupModalOpen(true),
      },
    ];

    const pageItems: CommandItem[] = pages.map((p) => ({
      id: `pg-${p.id}`,
      label: p.title,
      meta: p.section === "shared" ? "Shared page" : "Private page",
      group: "Pages",
      icon: <FileText className="h-4 w-4 text-[#9B9A97]" />,
      run: () => setView("editor", p.id),
    }));

    const taskItems: CommandItem[] = homeTasks.map((t) => ({
      id: `tk-${t.id}`,
      label: t.title,
      meta: t.completed ? "Done" : `${t.priority} • ${t.dueLabel}`,
      group: "Tasks",
      icon: <CheckSquare className="h-4 w-4 text-[#2383E2]" />,
      run: () => setView("home"),
    }));

    const libItems: CommandItem[] = libraryItems
      .filter((i) => !i.archived)
      .map((i) => ({
        id: `lb-${i.id}`,
        label: i.name,
        meta: i.status,
        group: "Library",
        icon: <Library className="h-4 w-4 text-[#9B9A97]" />,
        run: () => setView("library"),
      }));

    const eventItems: CommandItem[] = calendarEvents.map((e) => ({
      id: `ev-${e.id}`,
      label: e.title,
      meta: `${e.dateLabel} • ${e.timeRange}`,
      group: "Meetings & Events",
      icon: <Calendar className="h-4 w-4 text-[#529CCA]" />,
      run: () => {
        setSelectedEventId(e.id);
        setView("calendar");
      },
    }));

    const visibleTasks = isAdmin
      ? platformTasks
      : platformTasks.filter((t) =>
          (t.assignees?.length ? t.assignees : [t.assignee]).some(
            (m) =>
              m.name.trim().toLowerCase() === auth.user.name.trim().toLowerCase()
          )
        );

    const platformTaskItems: CommandItem[] = visibleTasks.map((t) => ({
      id: `ptk-${t.id}`,
      label: t.title,
      meta: `${t.status} • ${t.assignee.name} • ${t.subtasks.length} subtasks`,
      group: "Project Tasks",
      icon: <CheckSquare className="h-4 w-4 text-[#529CCA]" />,
      run: () => {
        setView("tasks");
        setActiveTaskId(t.id);
      },
    }));

    const chatThreadItems: CommandItem[] = visibleTasks.flatMap((t) =>
      t.messages.map((m) => ({
        id: `msg-${m.id}`,
        label: `${m.author}: ${m.text}`,
        meta: `Chat in ${t.title}${m.kind === "voice" ? " (Voice)" : ""}`,
        group: "Conversations",
        icon: <MessageSquare className="h-4 w-4 text-[#A78BFA]" />,
        run: () => {
          setActiveGroupChatTaskId(t.id);
          setView("group-chats");
        },
      }))
    );

    return [
      ...quick,
      ...platformTaskItems,
      ...chatThreadItems,
      ...pageItems,
      ...taskItems,
      ...libItems,
      ...eventItems,
    ];
  }, [
    isAdmin,
    auth.user.name,
    pages,
    homeTasks,
    libraryItems,
    calendarEvents,
    platformTasks,
    setView,
    createPage,
    setSelectedEventId,
    setActiveTaskId,
    setActiveGroupChatTaskId,
    setBackupModalOpen,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, allItems]);

  if (!open) return null;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[selectedIndex];
      if (target) {
        target.run();
        setOpen(false);
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/55 pt-[12vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-[560px] overflow-hidden rounded-xl border border-white/10 bg-[#242424] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3">
          <Search className="h-4 w-4 text-[#9B9A97]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search pages, tasks, meetings, or jump to a view..."
            className="flex-1 bg-transparent text-[13.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
          />
          <kbd className="rounded border border-white/10 bg-[#1F1F1F] px-1.5 py-0.5 text-[10px] text-[#9B9A97]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto ws-scroll p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#6E6E6E]">
              No matching results for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  item.run();
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors",
                  idx === selectedIndex ? "bg-[#2F2F2F]" : "hover:bg-[#2A2A2A]"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {item.icon}
                  <span className="truncate text-[13px] text-[#EBEBEB]">{item.label}</span>
                </span>
                <span className="ml-3 shrink-0 text-[11px] text-[#6E6E6E]">{item.meta}</span>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#202020] px-4 py-2 text-[10.5px] text-[#6E6E6E]">
          <span>Use ↑↓ to navigate, Enter to select</span>
          <span>Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
