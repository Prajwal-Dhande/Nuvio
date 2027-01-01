"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Lightbulb, Pin, Plus, Trash2 } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { EditorBlock } from "@/store/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { pageToMarkdown } from "@/lib/productivity";
import { cn } from "@/lib/utils";
import { SLASH_OPTIONS, SlashMenu, SlashOption } from "./SlashMenu";

function renderCalloutContent(text: string) {
  const parts = text.split("/");
  if (parts.length === 1) return text;
  return (
    <>
      {parts.map((part, idx) => (
        <span key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span className="ws-inline-code mx-0.5">/</span>
          )}
        </span>
      ))}
    </>
  );
}

export function EditorView() {
  const pages = useWorkspaceStore((s) => s.pages);
  const activePageId = useWorkspaceStore((s) => s.activePageId);
  const updatePageTitle = useWorkspaceStore((s) => s.updatePageTitle);
  const updateBlock = useWorkspaceStore((s) => s.updateBlock);
  const insertBlockAfter = useWorkspaceStore((s) => s.insertBlockAfter);
  const deleteBlock = useWorkspaceStore((s) => s.deleteBlock);
  const setView = useWorkspaceStore((s) => s.setView);
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  const page = pages.find((p) => p.id === activePageId) ?? pages[1] ?? pages[0];

  const [slashBlockId, setSlashBlockId] = useState<string | null>(null);
  const [slashFilter, setSlashFilter] = useState("");
  const [slashActiveIdx, setSlashActiveIdx] = useState(0);
  const [editingCalloutId, setEditingCalloutId] = useState<string | null>(null);
  const blockRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  useEffect(() => {
    setSlashBlockId(null);
    setSlashFilter("");
    setSlashActiveIdx(0);
  }, [activePageId]);

  if (!page) return null;

  function filteredSlashOptions() {
    return SLASH_OPTIONS.filter(
      (o) =>
        o.label.toLowerCase().includes(slashFilter.toLowerCase()) ||
        o.description.toLowerCase().includes(slashFilter.toLowerCase())
    );
  }

  function applySlashOption(blockId: string, option: SlashOption) {
    if (option.type === "ask-ai") {
      updateBlock(page.id, blockId, { content: "" });
      setSlashBlockId(null);
      setView("chat");
      return;
    }

    const patch: Partial<EditorBlock> = {
      type: option.type,
      content:
        option.type === "callout"
          ? "Callout note — highlight key context or milestones."
          : "",
      checked: option.type === "todo" ? false : undefined,
      calloutIcon: option.type === "callout" ? "lightbulb" : undefined,
      language: option.type === "code" ? "typescript" : undefined,
      tableRows:
        option.type === "table"
          ? [
              ["Milestone", "Owner", "Status"],
              ["Kickoff Spec", "Prajwal D.", "In Progress"],
              ["QA Sign-off", "Sarah T.", "Planned"],
            ]
          : undefined,
    };
    updateBlock(page.id, blockId, patch);
    setSlashBlockId(null);
    setSlashFilter("");
    setSlashActiveIdx(0);

    window.setTimeout(() => {
      blockRefs.current[blockId]?.focus();
    }, 10);
  }

  function handleBlockChange(block: EditorBlock, value: string) {
    updateBlock(page.id, block.id, { content: value });
    const slashIdx = value.lastIndexOf("/");
    if (value.startsWith("/") || (slashIdx >= 0 && value[slashIdx - 1] === " ")) {
      setSlashBlockId(block.id);
      setSlashFilter(value.slice(slashIdx + 1));
      setSlashActiveIdx(0);
    } else if (slashBlockId === block.id) {
      setSlashBlockId(null);
      setSlashFilter("");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent, block: EditorBlock) {
    if (slashBlockId === block.id) {
      const opts = filteredSlashOptions();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashActiveIdx((i) => (opts.length ? (i + 1) % opts.length : 0));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashActiveIdx((i) =>
          opts.length ? (i - 1 + opts.length) % opts.length : 0
        );
        return;
      }
      if (e.key === "Enter" && opts[slashActiveIdx]) {
        e.preventDefault();
        applySlashOption(block.id, opts[slashActiveIdx]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setSlashBlockId(null);
        return;
      }
    }

    if (e.key === "Enter" && block.type !== "code") {
      e.preventDefault();
      const nextType = block.type === "todo" ? "todo" : "text";
      const createdId = insertBlockAfter(page.id, block.id, nextType, "");
      window.setTimeout(() => {
        blockRefs.current[createdId]?.focus();
      }, 15);
    } else if (e.key === "Backspace" && block.content === "" && page.blocks.length > 1) {
      e.preventDefault();
      const idx = page.blocks.findIndex((b) => b.id === block.id);
      const prev = page.blocks[idx - 1];
      deleteBlock(page.id, block.id);
      if (slashBlockId === block.id) setSlashBlockId(null);
      if (prev) {
        window.setTimeout(() => {
          blockRefs.current[prev.id]?.focus();
        }, 15);
      }
    }
  }

  return (
    <div className="h-full overflow-y-auto ws-scroll pb-48">
      {/* Wide Dusk-Blue Abstract Cover Banner */}
      {page.cover && (
        <div
          className="relative h-40 w-full sm:h-44 overflow-hidden border-b border-white/[0.06]"
          style={{
            backgroundImage: `url('${page.cover}'), linear-gradient(120deg, #27375D 0%, #3E5485 50%, #1F2636 100%)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}

      <div className="mx-auto max-w-[740px] px-6 sm:px-10">
        {/* Page Icon */}
        <div className={cn(page.cover ? "-mt-8 mb-3" : "mt-12 mb-3", "relative z-10")}>
          {page.teamColor ? (
            <div
              className="h-12 w-12 rounded-lg border border-white/10"
              style={{ backgroundColor: page.teamColor }}
            />
          ) : (
            <span className="text-[52px] leading-none select-none">{page.icon}</span>
          )}
        </div>

        {/* Editable Title + Export Markdown */}
        <div className="flex items-start justify-between gap-3">
          <input
            type="text"
            value={page.title}
            onChange={(e) => updatePageTitle(page.id, e.target.value)}
            placeholder="Untitled"
            className="w-full min-w-0 bg-transparent text-[32px] sm:text-[36px] font-bold tracking-[-0.025em] text-[#EBEBEB] placeholder:text-[#525252] outline-none"
          />
          <button
            type="button"
            onClick={() => {
              const md = pageToMarkdown(page.title, page.blocks);
              const blob = new Blob([md], { type: "text/markdown" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${(page.title || "page").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
              a.click();
              URL.revokeObjectURL(url);
              pushToast(`Exported "${page.title}.md"`);
            }}
            title="Export as Markdown"
            className="mt-2 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-[#242424] px-2.5 text-[11.5px] font-medium text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">Export .md</span>
          </button>
        </div>

        {/* Checklist progress bar when page contains to-dos */}
        {(() => {
          const todos = page.blocks.filter((b) => b.type === "todo");
          if (todos.length === 0) return null;
          const done = todos.filter((b) => b.checked).length;
          const pct = Math.round((done / todos.length) * 100);
          return (
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 max-w-[260px] overflow-hidden rounded-full bg-[#2F2F2F]">
                <div
                  className="h-full rounded-full bg-[#2383E2] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[11.5px] text-[#9B9A97]">
                {done}/{todos.length} completed • {pct}%
              </span>
            </div>
          );
        })()}

        {page.subtitle && (
          <p className="mt-2 text-[13.5px] text-[#9B9A97]">{page.subtitle}</p>
        )}

        {/* Editable Blocks */}
        <div className="mt-5 space-y-2.5">
          {page.blocks.map((block) => (
            <div key={block.id} className="group relative">
              {block.type === "callout" && (
                <div className="flex items-start gap-3 rounded-lg border border-[#4A3B22]/70 bg-[#2A2318] px-4 py-3 text-[13px] leading-relaxed text-[#D8CFC0]">
                  {block.calloutIcon === "pin" ? (
                    <Pin className="mt-0.5 h-4 w-4 shrink-0 text-[#E06C65]" />
                  ) : (
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B43]" />
                  )}
                  {editingCalloutId === block.id ? (
                    <textarea
                      autoFocus
                      rows={2}
                      value={block.content}
                      onBlur={() => setEditingCalloutId(null)}
                      onChange={(e) =>
                        updateBlock(page.id, block.id, { content: e.target.value })
                      }
                      className="flex-1 resize-none bg-transparent text-[13px] leading-relaxed text-[#EBEBEB] outline-none"
                    />
                  ) : (
                    <div
                      onClick={() => setEditingCalloutId(block.id)}
                      className="flex-1 cursor-text"
                    >
                      {renderCalloutContent(block.content)}
                    </div>
                  )}
                </div>
              )}

              {block.type === "heading1" && (
                <div className="relative">
                  <input
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                    }}
                    type="text"
                    value={block.content}
                    onChange={(e) => handleBlockChange(block, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, block)}
                    placeholder="Heading 1"
                    className="mt-4 w-full bg-transparent text-[22px] font-bold tracking-tight text-[#EBEBEB] placeholder:text-[#525252] outline-none"
                  />
                  {slashBlockId === block.id && (
                    <SlashMenu
                      activeIndex={slashActiveIdx}
                      onHover={setSlashActiveIdx}
                      filter={slashFilter}
                      onSelect={(opt) => applySlashOption(block.id, opt)}
                    />
                  )}
                </div>
              )}

              {block.type === "todo" && (
                <div className="relative flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={Boolean(block.checked)}
                    onChange={() =>
                      updateBlock(page.id, block.id, { checked: !block.checked })
                    }
                    ariaLabel={block.content || "To-do item"}
                  />
                  <input
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                    }}
                    type="text"
                    value={block.content}
                    onChange={(e) => handleBlockChange(block, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, block)}
                    placeholder="To-do item"
                    className={cn(
                      "min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[#525252]",
                      block.checked
                        ? "line-through text-[#6E6E6E]"
                        : "text-[#EBEBEB]"
                    )}
                  />
                  {block.codeBadge && (
                    <span className="ws-inline-code shrink-0">{block.codeBadge}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteBlock(page.id, block.id)}
                    aria-label="Remove block"
                    className="hidden rounded p-0.5 text-[#6E6E6E] hover:text-[#E06C65] group-hover:inline-flex"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                  {slashBlockId === block.id && (
                    <SlashMenu
                      activeIndex={slashActiveIdx}
                      onHover={setSlashActiveIdx}
                      filter={slashFilter}
                      onSelect={(opt) => applySlashOption(block.id, opt)}
                    />
                  )}
                </div>
              )}

              {block.type === "text" && (
                <div className="relative">
                  <input
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                    }}
                    type="text"
                    value={block.content}
                    onChange={(e) => handleBlockChange(block, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, block)}
                    placeholder="Type / for commands..."
                    className="w-full bg-transparent py-0.5 text-[13.5px] text-[#EBEBEB] placeholder:text-[#555555] outline-none"
                  />
                  {slashBlockId === block.id && (
                    <SlashMenu
                      activeIndex={slashActiveIdx}
                      onHover={setSlashActiveIdx}
                      filter={slashFilter}
                      onSelect={(opt) => applySlashOption(block.id, opt)}
                    />
                  )}
                </div>
              )}

              {block.type === "table" && block.tableRows && (
                <div className="my-2 overflow-hidden rounded-lg border border-white/[0.08]">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <tbody>
                      {block.tableRows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? "bg-[#242424] font-medium text-[#9B9A97]"
                              : "border-t border-white/[0.06] bg-[#1C1C1C] text-[#EBEBEB]"
                          }
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border-r border-white/[0.06] last:border-r-0 px-3 py-2"
                            >
                              <input
                                type="text"
                                value={cell}
                                onChange={(e) => {
                                  const next = block.tableRows!.map((r, ri) =>
                                    ri === rIdx
                                      ? r.map((c, ci) =>
                                          ci === cIdx ? e.target.value : c
                                        )
                                      : r
                                  );
                                  updateBlock(page.id, block.id, { tableRows: next });
                                }}
                                className="w-full bg-transparent outline-none"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.type === "code" && (
                <div className="my-2 overflow-hidden rounded-lg border border-white/[0.08] bg-[#1E1E1E]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#242424] px-3 py-1.5 text-[11px] text-[#9B9A97]">
                    <span>{block.language ?? "typescript"}</span>
                    <button
                      type="button"
                      onClick={() => deleteBlock(page.id, block.id)}
                      className="text-[#6E6E6E] hover:text-[#E06C65]"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    ref={(el) => {
                      blockRefs.current[block.id] = el;
                    }}
                    rows={4}
                    value={block.content}
                    onChange={(e) =>
                      updateBlock(page.id, block.id, { content: e.target.value })
                    }
                    placeholder="// Write code here..."
                    className="w-full resize-y bg-transparent p-3 font-mono text-[12px] leading-relaxed text-[#EBEBEB] placeholder:text-[#555555] outline-none"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add block shortcut */}
        <button
          type="button"
          onClick={() => {
            const id = insertBlockAfter(page.id, page.blocks[page.blocks.length - 1]?.id ?? null, "text", "/");
            setSlashBlockId(id);
            setSlashFilter("");
            setSlashActiveIdx(0);
            window.setTimeout(() => blockRefs.current[id]?.focus(), 15);
          }}
          className="mt-5 inline-flex items-center gap-1.5 rounded px-2 py-1 text-[12px] text-[#6E6E6E] hover:bg-[#242424] hover:text-[#EBEBEB] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Add block or type /
        </button>
      </div>
    </div>
  );
}
