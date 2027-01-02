"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { cn } from "@/lib/utils";

export function NotificationsPopover() {
  const notifications = useWorkspaceStore((s) => s.notifications);
  const markNotificationRead = useWorkspaceStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useWorkspaceStore((s) => s.markAllNotificationsRead);
  const setView = useWorkspaceStore((s) => s.setView);
  const setActiveTaskId = useWorkspaceStore((s) => s.setActiveTaskId);
  const setActiveGroupChatTaskId = useWorkspaceStore((s) => s.setActiveGroupChatTaskId);
  const auth = useWorkspaceStore((s) => s.auth);

  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        title="Notifications"
        className="relative rounded p-1.5 hover:bg-[#2F2F2F] hover:text-[#EBEBEB] transition-colors"
      >
        <Bell className="h-3.5 w-3.5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#E06C65]" />
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fixed left-3 right-3 top-12 z-50 rounded-xl border border-white/10 bg-[#242424] shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-9 sm:w-[320px]">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-2.5">
              <span className="text-[12.5px] font-semibold text-[#EBEBEB]">
                Notifications ({unreadCount})
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] text-[#529CCA] hover:underline"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[280px] divide-y divide-white/[0.06] overflow-y-auto ws-scroll">
              {notifications.length === 0 ? (
                <p className="py-8 text-center text-[12px] text-[#6E6E6E]">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.targetView === "group-chats") {
                        if (n.targetTaskId) setActiveGroupChatTaskId(n.targetTaskId);
                        setView("group-chats");
                      } else if (n.targetView === "admin") {
                        setView(auth.role === "admin" ? "home" : "tasks");
                      } else {
                        if (n.targetView) setView(n.targetView);
                        if (n.targetTaskId && n.targetView === "tasks") {
                          setActiveTaskId(n.targetTaskId);
                        }
                      }
                      setOpen(false);
                    }}
                    className={cn(
                      "block w-full px-3.5 py-2.5 text-left hover:bg-[#2F2F2F] transition-colors",
                      !n.read && "bg-[#1D2D3E]/20"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-medium text-[#EBEBEB]">
                        {n.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-[#6E6E6E]">
                        {n.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#9B9A97]">{n.body}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
