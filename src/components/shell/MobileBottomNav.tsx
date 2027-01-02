"use client";

import {
  CheckSquare,
  Home,
  Library,
  Menu,
  Sparkles,
} from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const activeView = useWorkspaceStore((s) => s.activeView);
  const userPlan = useWorkspaceStore((s) => s.userPlan);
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
      id: "tasks",
      label: "Tasks",
      icon: CheckSquare,
      active: activeView === "tasks",
      onClick: () => setView("tasks"),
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
        activeView === "editor" ||
        activeView === "shared" ||
        activeView === "group-chats" ||
        activeView === "admin",
      onClick: () => setSidebarOpen(true),
    },
  ];

  return (
    <nav
      aria-label="Mobile workspace navigation"
      className="flex md:hidden shrink-0 items-center justify-around border-t border-white/[0.08] bg-[#202020] px-1 pt-1"
      style={{
        paddingBottom:
          userPlan === "free"
            ? "0.25rem"
            : "max(0.35rem, env(safe-area-inset-bottom))",
      }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={cn(
              "flex min-h-[48px] min-w-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-md py-1 text-[10px] font-medium transition-transform touch-manipulation active:scale-95",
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
