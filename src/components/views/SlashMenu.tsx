"use client";

import {
  CheckSquare,
  Code2,
  Heading1,
  Lightbulb,
  Sparkles,
  Table2,
  Type,
} from "lucide-react";
import { BlockType } from "@/store/types";
import { cn } from "@/lib/utils";

export interface SlashOption {
  id: string;
  type: BlockType | "ask-ai";
  label: string;
  description: string;
  icon: React.ReactNode;
}

export const SLASH_OPTIONS: SlashOption[] = [
  {
    id: "opt-text",
    type: "text",
    label: "Text",
    description: "Start writing with plain text",
    icon: <Type className="h-4 w-4 text-[#9B9A97]" />,
  },
  {
    id: "opt-h1",
    type: "heading1",
    label: "Heading 1",
    description: "Big section heading",
    icon: <Heading1 className="h-4 w-4 text-[#9B9A97]" />,
  },
  {
    id: "opt-todo",
    type: "todo",
    label: "To-do list",
    description: "Track tasks with a to-do list",
    icon: <CheckSquare className="h-4 w-4 text-[#529CCA]" />,
  },
  {
    id: "opt-table",
    type: "table",
    label: "Table",
    description: "Add a simple table",
    icon: <Table2 className="h-4 w-4 text-[#9B9A97]" />,
  },
  {
    id: "opt-callout",
    type: "callout",
    label: "Callout",
    description: "Make writing stand out",
    icon: <Lightbulb className="h-4 w-4 text-[#D99B43]" />,
  },
  {
    id: "opt-code",
    type: "code",
    label: "Code block",
    description: "Write code or code snippets",
    icon: <Code2 className="h-4 w-4 text-[#9B9A97]" />,
  },
  {
    id: "opt-ai",
    type: "ask-ai",
    label: "Ask AI",
    description: "Ask AI to write or generate",
    icon: <Sparkles className="h-4 w-4 text-[#A78BFA]" />,
  },
];

export function SlashMenu({
  activeIndex,
  onHover,
  onSelect,
  filter,
}: {
  activeIndex: number;
  onHover: (idx: number) => void;
  onSelect: (option: SlashOption) => void;
  filter: string;
}) {
  const options = SLASH_OPTIONS.filter(
    (o) =>
      o.label.toLowerCase().includes(filter.toLowerCase()) ||
      o.description.toLowerCase().includes(filter.toLowerCase())
  );

  if (options.length === 0) return null;

  return (
    <div className="absolute left-0 top-full z-40 mt-1.5 w-[310px] overflow-hidden rounded-lg border border-white/10 bg-[#242424] shadow-2xl">
      <div className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E6E6E]">
        Basic Blocks
      </div>
      <div className="max-h-[290px] overflow-y-auto ws-scroll p-1.5">
        {options.map((option, idx) => (
          <button
            key={option.id}
            type="button"
            onMouseEnter={() => onHover(idx)}
            onMouseDown={(e) => {
              // Prevent textarea blur before selection completes
              e.preventDefault();
              onSelect(option);
            }}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors",
              idx === activeIndex ? "bg-[#2F2F2F]" : "hover:bg-[#2B2B2B]"
            )}
          >
            <span className="flex items-center gap-2.5">
              {option.icon}
              <span className="text-[12.5px] font-medium text-[#EBEBEB]">
                {option.label}
              </span>
            </span>
            <span className="text-[10.5px] text-[#6E6E6E] whitespace-nowrap">
              {option.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
