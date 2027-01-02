"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  Columns3,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Group,
  LayoutGrid,
  Library as LibraryIcon,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { LIBRARY_TEMPLATES } from "@/store/seed";
import {
  LibraryItem,
  LibraryStatus,
  LibraryViewTab,
  PriorityLevel,
} from "@/store/types";
import { StatusPill } from "@/components/ui/StatusPill";
import { PriorityPill } from "@/components/ui/PriorityPill";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";
import { toDateKey } from "@/lib/productivity";

const STATUS_ORDER: LibraryStatus[] = [
  "Design",
  "In Progress",
  "In Review",
  "Done",
  "Blocked",
];

const ICON_CHOICES = ["📄", "📚", "🚀", "🎨", "⚙️", "📋", "📝", "💡", "🔗", "🗂️"];

const COLUMN_PILL_STYLE: Record<LibraryStatus, string> = {
  Design: "bg-[#2D243B] text-[#A78BFA]",
  "In Progress": "bg-[#1D2D3E] text-[#529CCA]",
  "In Review": "bg-[#3B2E1E] text-[#D99B43]",
  Done: "bg-[#1C3829] text-[#4DAB78]",
  Blocked: "bg-[#3D2222] text-[#E06C65]",
};

function csvCell(value: unknown): string {
  const s = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function LibraryView() {
  const auth = useWorkspaceStore((s) => s.auth);
  const teamMembers = useWorkspaceStore((s) => s.teamMembers);
  const projects = useWorkspaceStore((s) => s.projects);
  const libraryItems = useWorkspaceStore((s) => s.libraryItems);
  const libraryTab = useWorkspaceStore((s) => s.libraryTab);
  const customViews = useWorkspaceStore((s) => s.customLibraryViews);
  const pages = useWorkspaceStore((s) => s.pages);

  const setLibraryTab = useWorkspaceStore((s) => s.setLibraryTab);
  const addCustomLibraryView = useWorkspaceStore((s) => s.addCustomLibraryView);
  const deleteCustomLibraryView = useWorkspaceStore((s) => s.deleteCustomLibraryView);
  const addLibraryItem = useWorkspaceStore((s) => s.addLibraryItem);
  const updateLibraryItem = useWorkspaceStore((s) => s.updateLibraryItem);
  const deleteLibraryItem = useWorkspaceStore((s) => s.deleteLibraryItem);
  const clearLibraryArchive = useWorkspaceStore((s) => s.clearLibraryArchive);
  const cycleLibraryStatus = useWorkspaceStore((s) => s.cycleLibraryStatus);
  const setLibraryStatus = useWorkspaceStore((s) => s.setLibraryStatus);
  const cycleLibraryPriority = useWorkspaceStore((s) => s.cycleLibraryPriority);
  const archiveLibraryItem = useWorkspaceStore((s) => s.archiveLibraryItem);
  const restoreLibraryItem = useWorkspaceStore((s) => s.restoreLibraryItem);
  const createPageFromTemplate = useWorkspaceStore((s) => s.createPageFromTemplate);
  const addPlatformTask = useWorkspaceStore((s) => s.addPlatformTask);
  const setView = useWorkspaceStore((s) => s.setView);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const todayIso = toDateKey(new Date());
  const isAdmin = auth.role === "admin";

  const [activeCustomView, setActiveCustomView] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LibraryStatus | "All">("All");
  const [sortBy, setSortBy] = useState<"default" | "name" | "priority" | "due">("default");
  const [showKanbanPreview, setShowKanbanPreview] = useState(true);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showPropsMenu, setShowPropsMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [visibleProps, setVisibleProps] = useState({
    priority: true,
    owner: true,
    dueDate: true,
    tags: true,
  });

  // New item composer
  const [addingRow, setAddingRow] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("📄");
  const [newStatus, setNewStatus] = useState<LibraryStatus>("In Progress");
  const [newPriority, setNewPriority] = useState<PriorityLevel>("Medium");
  const [newOwner, setNewOwner] = useState(auth.user.name);
  const [newDue, setNewDue] = useState(todayIso);
  const [newTags, setNewTags] = useState("");

  // Custom view creation
  const [addingView, setAddingView] = useState(false);
  const [newViewName, setNewViewName] = useState("");

  // Editor modal for clicking any row/card
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const editingItem: LibraryItem | null =
    editingId ? libraryItems.find((i) => i.id === editingId) ?? null : null;

  const archivedCount = libraryItems.filter((i) => Boolean(i.archived)).length;

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cv = activeCustomView?.trim().toLowerCase() ?? "";

    const list = libraryItems.filter((item) => {
      if (libraryTab === "archive") return Boolean(item.archived);
      if (item.archived) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (cv) {
        const matchesView =
          item.name.toLowerCase().includes(cv) ||
          item.status.toLowerCase().includes(cv) ||
          item.tags.some((t) => t.toLowerCase().includes(cv)) ||
          item.ownerName.toLowerCase().includes(cv);
        if (!matchesView) return false;
      }
      if (q) {
        const matchesQuery =
          item.name.toLowerCase().includes(q) ||
          item.ownerName.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q)) ||
          (item.notes ?? "").toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });

    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "priority") {
      const rank = { High: 0, Medium: 1, Low: 2 };
      return [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
    }
    if (sortBy === "due") {
      return [...list].sort((a, b) =>
        (a.isoDueDate ?? a.dueDate).localeCompare(b.isoDueDate ?? b.dueDate)
      );
    }
    return list;
  }, [libraryItems, libraryTab, activeCustomView, query, statusFilter, sortBy]);

  function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    addLibraryItem({
      name: newName,
      icon: newIcon,
      status: newStatus,
      priority: newPriority,
      ownerName: newOwner || auth.user.name,
      isoDueDate: newDue || todayIso,
      tags: newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setNewName("");
    setNewTags("");
    setNewIcon("📄");
    setAddingRow(false);
    pushToast("New Library record added");
  }

  function handleCreateView(e: React.FormEvent) {
    e.preventDefault();
    const clean = newViewName.trim();
    if (!clean) return;
    addCustomLibraryView(clean);
    setActiveCustomView(clean);
    setLibraryTab("table");
    setNewViewName("");
    setAddingView(false);
    pushToast(`Created filtered view "${clean}"`);
  }

  function handleExportCSV() {
    const header = ["Name", "Status", "Priority", "Owner", "Due Date", "Tags", "Link", "Notes"];
    const rows = visibleItems.map((i) => [
      csvCell(i.name),
      csvCell(i.status),
      csvCell(i.priority),
      csvCell(i.ownerName),
      csvCell(i.dueDate),
      csvCell(i.tags.join("; ")),
      csvCell(i.link ?? ""),
      csvCell(i.notes ?? ""),
    ]);
    const csv = [header.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nuvio-library-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMoreMenu(false);
    pushToast(`Exported ${visibleItems.length} Library item(s) to CSV`);
  }

  function handlePromoteToTask(item: LibraryItem) {
    const targetMember =
      teamMembers.find(
        (m) =>
          m.role !== "Admin" &&
          m.name.toLowerCase() === item.ownerName.toLowerCase()
      ) ?? teamMembers.find((m) => m.role !== "Admin");
    if (!targetMember) {
      pushToast("Add a team member in Home first");
      return;
    }
    addPlatformTask({
      title: item.name,
      description: item.notes || `Created from Library record "${item.name}".`,
      projectId: projects[0]?.id ?? "proj-core",
      priority: item.priority,
      dueDate: item.isoDueDate || todayIso,
      assignees: [targetMember],
    });
    pushToast(`Assigned "${item.name}" to ${targetMember.name}`);
  }

  const tabs: { id: LibraryViewTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "all", label: "All Pages", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
    { id: "board", label: "Board", icon: <Columns3 className="h-3.5 w-3.5" /> },
    { id: "templates", label: "Templates", icon: <Sparkles className="h-3.5 w-3.5" /> },
    {
      id: "archive",
      label: "Archive",
      icon: <Archive className="h-3.5 w-3.5" />,
      badge: archivedCount || undefined,
    },
  ];

  function renderKanbanBoard() {
    return (
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:overflow-visible lg:snap-none">
        {STATUS_ORDER.map((colStatus) => {
          const colItems = visibleItems.filter((i) => i.status === colStatus);
          return (
            <div
              key={colStatus}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  setLibraryStatus(draggedId, colStatus);
                  setDraggedId(null);
                }
              }}
              className="min-h-[150px] min-w-[78vw] snap-start rounded-lg border border-white/[0.06] bg-[#1E1E1E]/80 p-2.5 sm:min-w-[230px] lg:min-w-0"
            >
              <div className="mb-2.5 flex items-center gap-2 px-0.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                    COLUMN_PILL_STYLE[colStatus]
                  )}
                >
                  {colStatus}
                </span>
                <span className="text-[11px] text-[#6E6E6E] tabular-nums">
                  ({colItems.length})
                </span>
              </div>

              <div className="space-y-2">
                {colItems.map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggedId(card.id)}
                    onClick={() => setEditingId(card.id)}
                    title="Click to edit or drag to another column"
                    className="cursor-pointer rounded-md border border-white/[0.08] bg-[#242424] p-2.5 transition-colors hover:bg-[#2A2A2A]"
                  >
                    <p className="flex items-start gap-1.5 text-[12px] font-medium leading-snug text-[#EBEBEB]">
                      <span className="shrink-0 text-[12.5px]">{card.icon}</span>
                      <span className="truncate">{card.name}</span>
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <PriorityPill priority={card.priority} />
                      <span className="text-[10.5px] text-[#6E6E6E] tabular-nums">
                        {card.shortDue}
                      </span>
                    </div>
                  </div>
                ))}
                {colItems.length === 0 && (
                  <div className="rounded border border-dashed border-white/[0.06] py-5 text-center text-[10.5px] text-[#555555]">
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll px-4 py-5 pb-16 sm:px-8 sm:py-6">
      <div className="mx-auto max-w-[1140px]">
        {/* Header */}
        <h1 className="flex items-center gap-2.5 text-[24px] font-bold tracking-[-0.025em] text-[#EBEBEB] sm:text-[28px]">
          <LibraryIcon className="h-6 w-6 shrink-0 text-[#529CCA]" />
          Library
        </h1>
        <p className="mt-1 text-[13px] text-[#9B9A97]">
          Central repository for team databases, docs, links, and reusable templates — synced live to Supabase.
        </p>

        {/* View switcher tabs */}
        <div className="mt-5 flex items-center gap-3 overflow-x-auto border-b border-white/[0.08] text-[12.5px] sm:gap-4">
          {tabs.map((tab) => {
            const active = libraryTab === tab.id && !activeCustomView;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCustomView(null);
                  setLibraryTab(tab.id);
                }}
                className={cn(
                  "-mb-px flex shrink-0 whitespace-nowrap items-center gap-1.5 border-b-2 pb-2.5 transition-colors",
                  active
                    ? "border-[#2383E2] font-medium text-[#EBEBEB]"
                    : "border-transparent text-[#9B9A97] hover:text-[#EBEBEB]"
                )}
              >
                {tab.icon}
                {tab.label}
                {tab.badge !== undefined && (
                  <span className="rounded-full bg-[#2A2A2A] px-1.5 py-0.5 text-[10px] text-[#9B9A97] tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          {customViews.map((cv) => {
            const active = activeCustomView === cv;
            return (
              <div
                key={cv}
                className={cn(
                  "-mb-px flex shrink-0 whitespace-nowrap items-center gap-1 border-b-2 pb-2.5 transition-colors",
                  active
                    ? "border-[#2383E2] font-medium text-[#EBEBEB]"
                    : "border-transparent text-[#9B9A97] hover:text-[#EBEBEB]"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveCustomView(cv);
                    setLibraryTab("table");
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {cv}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCustomLibraryView(cv);
                    if (activeCustomView === cv) setActiveCustomView(null);
                  }}
                  aria-label={`Remove ${cv} view`}
                  className="rounded p-0.5 text-[#6E6E6E] hover:text-[#E06C65]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {addingView ? (
            <form onSubmit={handleCreateView} className="mb-1.5 flex shrink-0 items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
                placeholder="Tag/filter view..."
                className="h-6 w-28 rounded border border-white/10 bg-[#242424] px-2 text-[11.5px] text-[#EBEBEB] outline-none"
              />
              <button
                type="submit"
                className="h-6 rounded bg-[#2383E2] px-2 text-[11px] font-medium text-white"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setAddingView(false)}
                className="text-[#6E6E6E] hover:text-[#EBEBEB]"
              >
                <X className="h-3 w-3" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingView(true)}
              className="flex shrink-0 whitespace-nowrap items-center gap-1 pb-2.5 text-[#6E6E6E] hover:text-[#EBEBEB]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add view
            </button>
          )}
        </div>

        {/* Toolbar (Table / Board / Archive) */}
        {(libraryTab === "table" || libraryTab === "board" || libraryTab === "archive") && (
          <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-8 w-full items-center gap-2 rounded-md border border-white/[0.08] bg-[#202020] px-2.5 sm:max-w-[260px]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, owner, tags..."
                className="flex-1 bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-[#6E6E6E] hover:text-[#EBEBEB]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#9B9A97]">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowFilterMenu((v) => !v);
                    setShowSortMenu(false);
                    setShowPropsMenu(false);
                    setShowMoreMenu(false);
                  }}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]",
                    statusFilter !== "All" && "bg-[#1D2D3E] text-[#529CCA]"
                  )}
                >
                  <Filter className="h-3.5 w-3.5" />
                  {statusFilter === "All" ? "Filter" : statusFilter}
                </button>
                {showFilterMenu && (
                  <div className="absolute left-0 top-8 z-30 w-40 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl sm:left-auto sm:right-0">
                    {(["All", ...STATUS_ORDER] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setStatusFilter(st);
                          setShowFilterMenu(false);
                        }}
                        className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[12px] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                      >
                        <span>{st}</span>
                        {statusFilter === st && <span className="text-[#529CCA]">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowSortMenu((v) => !v);
                    setShowFilterMenu(false);
                    setShowPropsMenu(false);
                    setShowMoreMenu(false);
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort
                </button>
                {showSortMenu && (
                  <div className="absolute left-0 top-8 z-30 w-36 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl sm:left-auto sm:right-0">
                    {[
                      { id: "default", label: "Default" },
                      { id: "name", label: "Name (A–Z)" },
                      { id: "priority", label: "Priority" },
                      { id: "due", label: "Due date" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSortBy(s.id as typeof sortBy);
                          setShowSortMenu(false);
                        }}
                        className="block w-full rounded px-2.5 py-1.5 text-left text-[12px] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {libraryTab === "table" && (
                <button
                  type="button"
                  onClick={() => setShowKanbanPreview((v) => !v)}
                  className={cn(
                    "hidden sm:inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]",
                    showKanbanPreview && "text-[#EBEBEB]"
                  )}
                >
                  <Group className="h-3.5 w-3.5" />
                  Group by: Status
                </button>
              )}

              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setShowPropsMenu((v) => !v);
                    setShowFilterMenu(false);
                    setShowSortMenu(false);
                    setShowMoreMenu(false);
                  }}
                  className="inline-flex h-7 items-center rounded px-2 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  Properties
                </button>
                {showPropsMenu && (
                  <div className="absolute right-0 top-8 z-30 w-40 space-y-1 rounded-lg border border-white/10 bg-[#242424] p-1.5 text-[12px] shadow-xl">
                    {(
                      [
                        { key: "priority", label: "Priority" },
                        { key: "owner", label: "Owner" },
                        { key: "dueDate", label: "Due Date" },
                        { key: "tags", label: "Tags" },
                      ] as const
                    ).map((prop) => (
                      <label
                        key={prop.key}
                        className="flex cursor-pointer items-center justify-between rounded px-2 py-1 text-[#EBEBEB] hover:bg-[#2F2F2F]"
                      >
                        <span>{prop.label}</span>
                        <input
                          type="checkbox"
                          checked={visibleProps[prop.key]}
                          onChange={() =>
                            setVisibleProps((p) => ({
                              ...p,
                              [prop.key]: !p[prop.key],
                            }))
                          }
                          className="accent-[#2383E2]"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu((v) => !v);
                    setShowFilterMenu(false);
                    setShowSortMenu(false);
                    setShowPropsMenu(false);
                  }}
                  aria-label="More library options"
                  className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
                {showMoreMenu && (
                  <div className="absolute right-0 top-8 z-30 w-44 rounded-lg border border-white/10 bg-[#242424] p-1 text-[12px] shadow-xl">
                    <button
                      type="button"
                      disabled={visibleItems.length === 0}
                      onClick={handleExportCSV}
                      className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[#EBEBEB] hover:bg-[#2F2F2F] disabled:opacity-40"
                    >
                      <Download className="h-3.5 w-3.5 text-[#529CCA]" />
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setStatusFilter("All");
                        setSortBy("default");
                        setActiveCustomView(null);
                        setShowMoreMenu(false);
                      }}
                      className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[#EBEBEB] hover:bg-[#2F2F2F]"
                    >
                      Reset filters
                    </button>
                    {libraryTab === "archive" && archivedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          clearLibraryArchive();
                          setShowMoreMenu(false);
                          pushToast("Archive emptied");
                        }}
                        className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[#E06C65] hover:bg-[#2F2F2F]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Empty archive
                      </button>
                    )}
                  </div>
                )}
              </div>

              {libraryTab !== "archive" && (
                <button
                  type="button"
                  onClick={() => {
                    setNewOwner(auth.user.name);
                    setAddingRow(true);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#1B72C7] touch-manipulation"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active custom view notice */}
        {activeCustomView && (
          <div className="mt-2.5 flex items-center gap-2 text-[11.5px] text-[#9B9A97]">
            <span>
              Filtered by custom view <strong className="text-[#EBEBEB]">&ldquo;{activeCustomView}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => setActiveCustomView(null)}
              className="text-[#529CCA] hover:underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Real new record composer */}
        {addingRow && (
          <form
            onSubmit={handleCreateItem}
            className="mt-3 space-y-2.5 rounded-lg border border-white/10 bg-[#242424] p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Record icon"
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                className="h-8 rounded bg-[#191919] px-2 text-[14px] outline-none"
              >
                {ICON_CHOICES.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
              <input
                type="text"
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Record name (e.g., API Guidelines, Client Spec)..."
                className="h-8 min-w-[180px] flex-1 rounded bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none focus:ring-1 focus:ring-[#2383E2]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as LibraryStatus)}
                className="h-8 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
              >
                {STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                className="h-8 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select
                aria-label="Owner"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                className="h-8 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
              >
                {teamMembers.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label="Due date"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="h-8 rounded bg-[#191919] px-2 text-[12px] text-[#EBEBEB] outline-none"
              />
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="h-8 min-w-[140px] flex-1 rounded bg-[#191919] px-2.5 text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
              <button
                type="submit"
                className="h-8 rounded bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
              >
                Add record
              </button>
              <button
                type="button"
                onClick={() => setAddingRow(false)}
                className="rounded p-1 text-[#6E6E6E] hover:text-[#EBEBEB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* TABLE VIEW + SYNCED KANBAN PREVIEW */}
        {libraryTab === "table" && (
          <>
            {visibleItems.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] bg-[#202020] px-4 py-12 text-center">
                <p className="text-[13px] text-[#9B9A97]">
                  {libraryItems.filter((i) => !i.archived).length === 0
                    ? "Your Library database is empty."
                    : "No Library records match the current filter."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (libraryItems.filter((i) => !i.archived).length === 0) {
                      setNewOwner(auth.user.name);
                      setAddingRow(true);
                    } else {
                      setQuery("");
                      setStatusFilter("All");
                      setActiveCustomView(null);
                    }
                  }}
                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {libraryItems.filter((i) => !i.archived).length === 0
                    ? "Add first record"
                    : "Reset filters"}
                </button>
              </div>
            ) : (
              <>
                <div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.08]">
                  <table className="w-full min-w-[700px] border-collapse text-left text-[12.5px]">
                    <thead className="border-b border-white/[0.08] bg-[#1E1E1E] text-[11.5px] font-medium text-[#9B9A97]">
                      <tr>
                        <th className="w-[30%] py-2 pl-3 pr-2">Aa Name</th>
                        <th className="w-[15%] px-3 py-2">Status</th>
                        {visibleProps.priority && <th className="w-[12%] px-3 py-2">Priority</th>}
                        {visibleProps.owner && <th className="w-[12%] px-3 py-2">Owner</th>}
                        {visibleProps.dueDate && <th className="w-[13%] px-3 py-2">Due Date</th>}
                        {visibleProps.tags && <th className="w-[13%] px-3 py-2">Tags</th>}
                        <th className="w-[5%] px-2 py-2 text-right">Act</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] bg-[#191919]">
                      {visibleItems.map((item) => (
                        <tr
                          key={item.id}
                          className="group transition-colors hover:bg-[#222222]"
                        >
                          <td className="py-2 pl-3 pr-2 font-medium text-[#EBEBEB]">
                            <button
                              type="button"
                              onClick={() => setEditingId(item.id)}
                              className="flex max-w-full items-center gap-2 text-left hover:underline"
                            >
                              <span>{item.icon}</span>
                              <span className="truncate">{item.name}</span>
                              {item.link && (
                                <ExternalLink className="h-3 w-3 shrink-0 text-[#529CCA]" />
                              )}
                            </button>
                          </td>
                          <td className="px-3 py-2">
                            <StatusPill
                              status={item.status}
                              onClick={() => cycleLibraryStatus(item.id)}
                            />
                          </td>
                          {visibleProps.priority && (
                            <td className="px-3 py-2">
                              <PriorityPill
                                priority={item.priority}
                                onClick={() => cycleLibraryPriority(item.id)}
                              />
                            </td>
                          )}
                          {visibleProps.owner && (
                            <td className="px-3 py-2">
                              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#9B9A97]">
                                <Avatar
                                  initials={item.ownerInitials}
                                  color={item.ownerColor}
                                  size="sm"
                                  title={item.ownerName}
                                />
                                <span className="truncate max-w-[90px]">{item.ownerName.split(" ")[0]}</span>
                              </span>
                            </td>
                          )}
                          {visibleProps.dueDate && (
                            <td className="px-3 py-2 text-[12px] text-[#9B9A97] tabular-nums">
                              {item.dueDate}
                            </td>
                          )}
                          {visibleProps.tags && (
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap gap-1">
                                {item.tags.slice(0, 2).map((t) => (
                                  <span
                                    key={t}
                                    className="inline-flex rounded bg-[#2A2A2A] px-1.5 py-0.5 text-[10.5px] text-[#9B9A97]"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </td>
                          )}
                          <td className="px-2 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                archiveLibraryItem(item.id);
                                pushToast(`Archived "${item.name}"`);
                              }}
                              title="Archive record"
                              aria-label={`Archive ${item.name}`}
                              className="inline-flex rounded p-1 text-[#6E6E6E] hover:text-[#EBEBEB]"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-2 px-1 text-[11.5px] text-[#6E6E6E]">
                  Count <span className="font-semibold text-[#EBEBEB] tabular-nums">{visibleItems.length}</span>
                </div>

                {showKanbanPreview && (
                  <section className="mt-5">
                    <h2 className="mb-3 flex items-center gap-2 text-[12.5px] font-medium text-[#9B9A97]">
                      <Columns3 className="h-3.5 w-3.5" />
                      <span>Kanban Card Preview</span>
                      <span className="text-[#525252]">•</span>
                      <span className="text-[#6E6E6E]">Click to edit or drag across statuses</span>
                    </h2>
                    {renderKanbanBoard()}
                  </section>
                )}
              </>
            )}
          </>
        )}

        {/* BOARD VIEW */}
        {libraryTab === "board" && <div className="mt-4">{renderKanbanBoard()}</div>}

        {/* ALL PAGES VIEW */}
        {libraryTab === "all" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setView("editor", p.id)}
                className="rounded-lg border border-white/[0.08] bg-[#242424] p-4 text-left transition-colors hover:bg-[#2A2A2A]"
              >
                <div className="flex items-center justify-between">
                  {p.teamColor ? (
                    <span
                      className="h-5 w-5 rounded-[4px]"
                      style={{ backgroundColor: p.teamColor }}
                    />
                  ) : (
                    <span className="text-[20px]">{p.icon}</span>
                  )}
                  <span className="rounded bg-[#2E2E2E] px-1.5 py-0.5 text-[10px] capitalize text-[#9B9A97]">
                    {p.section}
                  </span>
                </div>
                <p className="mt-3 text-[13.5px] font-semibold text-[#EBEBEB]">{p.title}</p>
                <p className="mt-1 text-[11.5px] text-[#6E6E6E]">{p.updatedAt}</p>
              </button>
            ))}
          </div>
        )}

        {/* TEMPLATES VIEW */}
        {libraryTab === "templates" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {LIBRARY_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#242424] p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[22px]">{tpl.icon}</span>
                    <span className="rounded bg-[#2E2E2E] px-2 py-0.5 text-[10.5px] text-[#9B9A97]">
                      {tpl.category}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-[14px] font-semibold text-[#EBEBEB]">
                    {tpl.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#9B9A97]">
                    {tpl.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => createPageFromTemplate(tpl)}
                  className="mt-4 inline-flex h-8 w-fit items-center gap-1.5 rounded-md bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Use template
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ARCHIVE VIEW */}
        {libraryTab === "archive" && (
          <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08]">
            {visibleItems.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-[#6E6E6E]">
                Archive is empty.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] bg-[#191919]">
                {visibleItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[12.5px]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span>{item.icon}</span>
                      <span className="truncate text-[#EBEBEB]">{item.name}</span>
                      <span className="hidden text-[11px] text-[#6E6E6E] sm:inline">
                        {item.dueDate}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          restoreLibraryItem(item.id);
                          pushToast(`Restored "${item.name}"`);
                        }}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#1D2D3E]"
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteLibraryItem(item.id);
                          pushToast(`Deleted "${item.name}"`);
                        }}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11.5px] font-medium text-[#E06C65] hover:bg-[#3D2222]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Library Record Modal / Mobile Bottom Sheet */}
      {editingItem && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
          onClick={() => setEditingId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${editingItem.name}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-[520px] overflow-y-auto ws-scroll rounded-t-2xl border border-white/10 bg-[#202020] p-5 shadow-2xl sm:rounded-2xl"
            style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <select
                  aria-label="Edit icon"
                  value={editingItem.icon}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, { icon: e.target.value })
                  }
                  className="h-9 rounded-md border border-white/10 bg-[#191919] px-2 text-[16px] outline-none"
                >
                  {ICON_CHOICES.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, { name: e.target.value })
                  }
                  className="h-9 flex-1 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[14px] font-semibold text-[#EBEBEB] outline-none focus:border-[#2383E2]"
                />
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Close editor"
                className="rounded-md p-1.5 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-[11px] font-medium text-[#9B9A97]">
                <span>Status</span>
                <select
                  value={editingItem.status}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, {
                      status: e.target.value as LibraryStatus,
                    })
                  }
                  className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none"
                >
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-[#9B9A97]">
                <span>Priority</span>
                <select
                  value={editingItem.priority}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, {
                      priority: e.target.value as PriorityLevel,
                    })
                  }
                  className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-[#9B9A97]">
                <span>Owner</span>
                <select
                  value={editingItem.ownerName}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, { ownerName: e.target.value })
                  }
                  className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none"
                >
                  {teamMembers.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-medium text-[#9B9A97]">
                <span>Due Date</span>
                <input
                  type="date"
                  value={editingItem.isoDueDate ?? todayIso}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, { isoDueDate: e.target.value })
                  }
                  className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none"
                />
              </label>
            </div>

            <label className="mt-3 block space-y-1 text-[11px] font-medium text-[#9B9A97]">
              <span>Tags (comma-separated)</span>
              <input
                type="text"
                value={editingItem.tags.join(", ")}
                onChange={(e) =>
                  updateLibraryItem(editingItem.id, {
                    tags: e.target.value.split(","),
                  })
                }
                placeholder="Docs, Product, Q1"
                className="h-9 w-full rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none focus:border-[#2383E2]"
              />
            </label>

            <label className="mt-3 block space-y-1 text-[11px] font-medium text-[#9B9A97]">
              <span>Resource URL (optional)</span>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={editingItem.link ?? ""}
                  onChange={(e) =>
                    updateLibraryItem(editingItem.id, { link: e.target.value })
                  }
                  placeholder="https://..."
                  className="h-9 flex-1 rounded-md border border-white/10 bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] outline-none focus:border-[#2383E2]"
                />
                {editingItem.link && (
                  <a
                    href={editingItem.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </label>

            <label className="mt-3 block space-y-1 text-[11px] font-medium text-[#9B9A97]">
              <span>Notes / Summary</span>
              <textarea
                rows={4}
                value={editingItem.notes ?? ""}
                onChange={(e) =>
                  updateLibraryItem(editingItem.id, { notes: e.target.value })
                }
                placeholder="Add details, links, decisions, or checklist notes..."
                className="w-full resize-y rounded-md border border-white/10 bg-[#191919] p-2.5 text-[12.5px] leading-relaxed text-[#EBEBEB] outline-none focus:border-[#2383E2]"
              />
            </label>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
              <div className="flex items-center gap-1.5">
                {editingItem.archived ? (
                  <button
                    type="button"
                    onClick={() => {
                      restoreLibraryItem(editingItem.id);
                      pushToast(`Restored "${editingItem.name}"`);
                      setEditingId(null);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#2F2F2F]"
                  >
                    <ArchiveRestore className="h-3.5 w-3.5" />
                    Restore
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      archiveLibraryItem(editingItem.id);
                      pushToast(`Archived "${editingItem.name}"`);
                      setEditingId(null);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    deleteLibraryItem(editingItem.id);
                    pushToast(`Deleted "${editingItem.name}"`);
                    setEditingId(null);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#E06C65] hover:bg-[#3D2222]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handlePromoteToTask(editingItem)}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#1D2D3E] px-2.5 text-[11.5px] font-medium text-[#529CCA] hover:opacity-90"
                  >
                    + Assign as Task
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="h-8 rounded-md bg-[#2383E2] px-3.5 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
