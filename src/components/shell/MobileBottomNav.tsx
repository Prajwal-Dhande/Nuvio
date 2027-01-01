"use client";

import {
  FileText,
  Home,
  Library,
  Menu,
  Sparkles,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const activeView = useWorkspaceStore((s) => s.activeView);
  const setView = useWorkspaceStore((s) => s.setView);
  const setSidebarOpen = useWorkspaceStore((s) => s.setSidebarOpen);

  const items = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      active: activeView === "home",
      onClick: () => setView("home"),
    },
    {
      id: "editor",
      label: "Docs",
      icon: FileText,
      active: activeView === "editor" || activeView === "shared",
      onClick: () => setView("editor", "page-roadmap"),
    },
    {
      id: "chat",
      label: "Nuvio AI",
      icon: Sparkles,
      active: activeView === "chat",
      onClick: () => setView("chat"),
    },
    {
      id: "library",
      label: "Library",
      icon: Library,
      active: activeView === "library",
      onClick: () => setView("library"),
    },
    {
      id: "more",
      label: "More",
      icon: Menu,
      active:
        activeView === "calendar" ||
        activeView === "meetings" ||
        activeView === "habits" ||
        activeView === "analytics" ||
        activeView === "goals" ||
        activeView === "timer" ||
        activeView === "tasks" ||
        activeView === "group-chats" ||
        activeView === "admin",
      onClick: () => setSidebarOpen(true),
    },
  ];

  return (
    <nav
      aria-label="Mobile workspace navigation"
      className="flex md:hidden shrink-0 items-center justify-around border-t border-white/[0.08] bg-[#202020] px-1 pt-1.5"
      style={{ paddingBottom: "max(0.4rem, env(safe-area-inset-bottom))" }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={cn(
              "flex min-w-[56px] flex-col items-center gap-0.5 rounded-md py-1 text-[10px] font-medium transition-colors",
              item.active
                ? "text-[#2383E2]"
                : "text-[#9B9A97] hover:text-[#EBEBEB]"
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
