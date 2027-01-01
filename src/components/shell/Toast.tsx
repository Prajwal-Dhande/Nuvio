"use client";

import { useWorkspaceStore } from "@/store/useWorkspaceStore";
import { Check, X } from "lucide-react";

export function ToastHost() {
  const toasts = useWorkspaceStore((s) => s.toasts);
  const dismissToast = useWorkspaceStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2 rounded-lg border border-white/10 bg-[#262626] px-3.5 py-2 text-[12.5px] font-medium text-[#EBEBEB] shadow-lg"
        >
          <Check className="h-3.5 w-3.5 text-[#4DAB78]" />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss"
            className="ml-1 text-[#6E6E6E] hover:text-[#EBEBEB]"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
