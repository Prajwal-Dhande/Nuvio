"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  ChevronDown,
  Columns3,
  FileText,
  Filter,
  Group,
  LayoutGrid,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Table2,
  X,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { LIBRARY_TEMPLATES } from "@/store/seed";
import { LibraryStatus, LibraryViewTab, PriorityLevel } from "@/store/types";
import { StatusPill } from "@/components/ui/StatusPill";
import { PriorityPill } from "@/components/ui/PriorityPill";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const STATUS_ORDER: LibraryStatus[] = [
  "Design",
  "In Progress",
  "In Review",
  "Done",
  "Blocked",
];

const COLUMN_PILL_STYLE: Record<LibraryStatus, string> = {
  Design: "bg-[#2D243B] text-[#A78BFA]",
  "In Progress": "bg-[#1D2D3E] text-[#529CCA]",
  "In Review": "bg-[#3B2E1E] text-[#D99B43]",
  Done: "bg-[#1C3829] text-[#4DAB78]",
  Blocked: "bg-[#3D2222] text-[#E06C65]",
};

export function LibraryView() {
  const libraryItems = useWorkspaceStore((s) => s.libraryItems);
  const libraryTab = useWorkspaceStore((s) => s.libraryTab);
  const customViews = useWorkspaceStore((s) => s.customLibraryViews);
  const pages = useWorkspaceStore((s) => s.pages);
  const setLibraryTab = useWorkspaceStore((s) => s.setLibraryTab);
  const addCustomLibraryView = useWorkspaceStore((s) => s.addCustomLibraryView);
  const addLibraryItem = useWorkspaceStore((s) => s.addLibraryItem);
  const cycleLibraryStatus = useWorkspaceStore((s) => s.cycleLibraryStatus);
  const setLibraryStatus = useWorkspaceStore((s) => s.setLibraryStatus);
  const cycleLibraryPriority = useWorkspaceStore((s) => s.cycleLibraryPriority);
  const archiveLibraryItem = useWorkspaceStore((s) => s.archiveLibraryItem);
  const restoreLibraryItem = useWorkspaceStore((s) => s.restoreLibraryItem);
  const createPageFromTemplate = useWorkspaceStore((s) => s.createPageFromTemplate);
  const setView = useWorkspaceStore((s) => s.setView);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LibraryStatus | "All">("All");
  const [sortBy, setSortBy] = useState<"default" | "name" | "priority" | "due">("default");
  const [showKanbanPreview, setShowKanbanPreview] = useState(true);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showPropsMenu, setShowPropsMenu] = useState(false);
  const [visibleProps, setVisibleProps] = useState({
    priority: true,
    owner: true,
    dueDate: true,
    tags: true,
  });
  const [addingRow, setAddingRow] = useState(false);
  const [newName, setNewName] = useState("");
  const [newStatus, setNewStatus] = useState<LibraryStatus>("In Progress");
  const [newPriority, setNewPriority] = useState<PriorityLevel>("Medium");
  const [addingView, setAddingView] = useState(false);
  const [newViewName, setNewViewName] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = libraryItems.filter((item) => {
      if (libraryTab === "archive") return Boolean(item.archived);
      if (item.archived) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.tags.some((t) => t.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });

    if (sortBy === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "priority") {
      const rank = { High: 0, Medium: 1, Low: 2 };
      return [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
    }
    if (sortBy === "due") return [...list].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return list;
  }, [libraryItems, libraryTab, query, statusFilter, sortBy]);

  function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    addLibraryItem(newName, newStatus, newPriority);
    setNewName("");
    setAddingRow(false);
    pushToast("New database item added");
  }

  function handleCreateView(e: React.FormEvent) {
    e.preventDefault();
    if (!newViewName.trim()) return;
    addCustomLibraryView(newViewName);
    setNewViewName("");
    setAddingView(false);
  }

  const tabs: { id: LibraryViewTab; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "All Pages", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
    { id: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
    { id: "board", label: "Board", icon: <Columns3 className="h-3.5 w-3.5" /> },
    { id: "templates", label: "Templates", icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: "archive", label: "Archive", icon: <Archive className="h-3.5 w-3.5" /> },
  ];

  function renderKanbanBoard() {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
              className="rounded-lg border border-white/[0.06] bg-[#1E1E1E]/80 p-2.5 min-h-[150px]"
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
                <span className="text-[11px] text-[#6E6E6E]">({colItems.length})</span>
              </div>

              <div className="space-y-2">
                {colItems.map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggedId(card.id)}
                    onClick={() => cycleLibraryStatus(card.id)}
                    title="Drag to another column or click to move status"
                    className="cursor-grab rounded-md border border-white/[0.08] bg-[#242424] p-2.5 transition-colors hover:bg-[#2A2A2A] active:cursor-grabbing"
                  >
                    <p className="flex items-start gap-1.5 text-[12px] font-medium text-[#EBEBEB] leading-snug">
                      <span className="shrink-0 text-[12.5px]">{card.icon}</span>
                      <span className="truncate">{card.name}</span>
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <PriorityPill priority={card.priority} />
                      <span className="text-[10.5px] text-[#6E6E6E]">{card.shortDue}</span>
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
    <div className="h-full overflow-y-auto ws-scroll px-6 sm:px-8 py-6 pb-20">
      <div className="mx-auto max-w-[1140px]">
        {/* Header */}
        <h1 className="flex items-center gap-2.5 text-[28px] font-bold tracking-[-0.025em] text-[#EBEBEB]">
          <span>📚</span>
          Library
        </h1>
        <p className="mt-1 text-[13px] text-[#9B9A97]">
          Central repository for company databases, documentation, research, and team resources.
        </p>

        {/* View switcher tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-white/[0.08] text-[12.5px]">
          {tabs.map((tab) => {
            const active = libraryTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLibraryTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 border-b-2 pb-2.5 -mb-px transition-colors",
                  active
                    ? "border-[#2383E2] font-medium text-[#EBEBEB]"
                    : "border-transparent text-[#9B9A97] hover:text-[#EBEBEB]"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}

          {customViews.map((cv) => (
            <span
              key={cv}
              className="flex items-center gap-1.5 border-b-2 border-transparent pb-2.5 -mb-px text-[#9B9A97]"
            >
              <FileText className="h-3.5 w-3.5" />
              {cv}
            </span>
          ))}

          {addingView ? (
            <form onSubmit={handleCreateView} className="mb-1.5 flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
                placeholder="View name..."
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
              className="flex items-center gap-1 pb-2.5 text-[#6E6E6E] hover:text-[#EBEBEB]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add view
            </button>
          )}
        </div>

        {/* Toolbar (for Table / Board / Archive) */}
        {(libraryTab === "table" || libraryTab === "board" || libraryTab === "archive") && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex h-8 w-full max-w-[260px] items-center gap-2 rounded-md border border-white/[0.08] bg-[#202020] px-2.5">
              <Search className="h-3.5 w-3.5 text-[#6E6E6E]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search library..."
                className="flex-1 bg-transparent text-[12px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#9B9A97]">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowFilterMenu((v) => !v);
                    setShowSortMenu(false);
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
                  <div className="absolute right-0 top-8 z-30 w-40 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl">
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
                        {st}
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
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort
                </button>
                {showSortMenu && (
                  <div className="absolute right-0 top-8 z-30 w-36 rounded-lg border border-white/10 bg-[#242424] p-1 shadow-xl">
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

              <button
                type="button"
                onClick={() => setShowKanbanPreview((v) => !v)}
                className="inline-flex h-7 items-center gap-1 rounded px-2 hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <Group className="h-3.5 w-3.5" />
                Group by: Status
              </button>

              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setShowPropsMenu((v) => !v);
                    setShowFilterMenu(false);
                    setShowSortMenu(false);
                  }}
                  className="inline-flex h-7 items-center rounded px-2 text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
                >
                  Properties
                </button>
                {showPropsMenu && (
                  <div className="absolute right-0 top-8 z-30 w-40 rounded-lg border border-white/10 bg-[#242424] p-1.5 shadow-xl space-y-1 text-[12px]">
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

              <button
                type="button"
                onClick={() => pushToast("Database synced to localStorage")}
                aria-label="More library options"
                className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[#2F2F2F] hover:text-[#EBEBEB]"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setAddingRow(true)}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#2383E2] px-2.5 text-[12px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                New
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>
            </div>
          </div>
        )}

        {/* Quick new row composer */}
        {addingRow && (
          <form
            onSubmit={handleCreateItem}
            className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#242424] p-2.5"
          >
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New database item title..."
              className="h-8 min-w-[200px] flex-1 rounded bg-[#191919] px-2.5 text-[12.5px] text-[#EBEBEB] placeholder:text-[#6E6E6E] outline-none"
            />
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
            <button
              type="submit"
              className="h-8 rounded bg-[#2383E2] px-3 text-[12px] font-medium text-white hover:bg-[#1B72C7]"
            >
              Add row
            </button>
            <button
              type="button"
              onClick={() => setAddingRow(false)}
              className="rounded p-1 text-[#6E6E6E] hover:text-[#EBEBEB]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* TABLE VIEW + SYNCED KANBAN PREVIEW */}
        {libraryTab === "table" && (
          <>
            <div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.08]">
              <table className="w-full min-w-[760px] border-collapse text-left text-[12.5px]">
                <thead className="border-b border-white/[0.08] bg-[#1E1E1E] text-[11.5px] font-medium text-[#9B9A97]">
                  <tr>
                    <th className="py-2 pl-3 pr-2 w-[30%]">Aa Name</th>
                    <th className="py-2 px-3 w-[15%]">Status</th>
                    {visibleProps.priority && <th className="py-2 px-3 w-[12%]">Priority</th>}
                    {visibleProps.owner && <th className="py-2 px-3 w-[11%]">Owner</th>}
                    {visibleProps.dueDate && <th className="py-2 px-3 w-[14%]">Due Date</th>}
                    {visibleProps.tags && <th className="py-2 px-3 w-[14%]">Tags</th>}
                    <th className="py-2 px-2 w-[4%] text-right">+</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] bg-[#191919]">
                  {visibleItems.map((item) => (
                    <tr
                      key={item.id}
                      className="group hover:bg-[#222222] transition-colors"
                    >
                      <td className="py-2 pl-3 pr-2 font-medium text-[#EBEBEB]">
                        <span className="flex items-center gap-2">
                          <span>{item.icon}</span>
                          <span className="truncate">{item.name}</span>
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <StatusPill
                          status={item.status}
                          onClick={() => cycleLibraryStatus(item.id)}
                        />
                      </td>
                      {visibleProps.priority && (
                        <td className="py-2 px-3">
                          <PriorityPill
                            priority={item.priority}
                            onClick={() => cycleLibraryPriority(item.id)}
                          />
                        </td>
                      )}
                      {visibleProps.owner && (
                        <td className="py-2 px-3">
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#9B9A97]">
                            <Avatar
                              initials={item.ownerInitials}
                              color={item.ownerColor}
                              size="sm"
                              title={item.ownerName}
                            />
                            {item.ownerInitials}
                          </span>
                        </td>
                      )}
                      {visibleProps.dueDate && (
                        <td className="py-2 px-3 text-[12px] text-[#9B9A97]">
                          {item.dueDate}
                        </td>
                      )}
                      {visibleProps.tags && (
                        <td className="py-2 px-3">
                          <span className="inline-flex rounded bg-[#2A2A2A] px-2 py-0.5 text-[11px] text-[#9B9A97]">
                            {item.tags.join(", ")}
                          </span>
                        </td>
                      )}
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            archiveLibraryItem(item.id);
                            pushToast(`Archived "${item.name}"`);
                          }}
                          title="Archive item"
                          className="hidden rounded p-1 text-[#6E6E6E] hover:text-[#EBEBEB] group-hover:inline-flex"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-2 px-2 text-[11.5px] text-[#6E6E6E]">
              Count <span className="font-semibold text-[#EBEBEB]">{visibleItems.length}</span>
            </div>

            {showKanbanPreview && (
              <section className="mt-5">
                <h2 className="mb-3 flex items-center gap-2 text-[12.5px] font-medium text-[#9B9A97]">
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>Kanban Card Preview</span>
                  <span className="text-[#525252]">•</span>
                  <span className="text-[#6E6E6E]">Grouped by Status</span>
                </h2>
                {renderKanbanBoard()}
              </section>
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
                className="rounded-lg border border-white/[0.08] bg-[#242424] p-4 text-left hover:bg-[#2A2A2A] transition-colors"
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
                    className="flex items-center justify-between px-4 py-3 text-[12.5px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span>{item.icon}</span>
                      <span className="text-[#EBEBEB]">{item.name}</span>
                      <span className="text-[11px] text-[#6E6E6E]">{item.dueDate}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        restoreLibraryItem(item.id);
                        pushToast(`Restored "${item.name}"`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11.5px] font-medium text-[#529CCA] hover:bg-[#1D2D3E]"
                    >
                      <ArchiveRestore className="h-3.5 w-3.5" />
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
