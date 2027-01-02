"use client";

import { CheckCircle2, Download } from "lucide-react";
import { usePWAInstall } from "./PWAInstallProvider";
import { cn } from "@/lib/utils";

interface InstallAppButtonProps {
  variant?: "pill" | "sidebar" | "menu" | "header-icon" | "footer-link";
  theme?: "light" | "dark";
  label?: string;
  className?: string;
  onAction?: () => void;
}

export function InstallAppButton({
  variant = "pill",
  theme,
  label = "Install app",
  className,
  onAction,
}: InstallAppButtonProps) {
  const { isInstalled, canPrompt, installing, triggerInstall } = usePWAInstall();

  function handleClick() {
    onAction?.();
    void triggerInstall(theme);
  }

  if (variant === "footer-link") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center gap-1.5 transition-colors text-left",
          theme === "dark"
            ? "text-[#D4D4D4] hover:text-white"
            : "text-[#111111] hover:text-[#6B6B6B]",
          className
        )}
      >
        <span>{isInstalled ? "App installed" : label}</span>
        {!isInstalled && <Download className="h-3 w-3 opacity-70" />}
      </button>
    );
  }

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-[#2F2F2F]",
          isInstalled ? "text-[#4DAB78]" : "text-[#EBEBEB]",
          className
        )}
      >
        {isInstalled ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#4DAB78]" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0 text-[#529CCA]" />
        )}
        <span className="flex-1">
          {isInstalled ? "Nuvio app installed" : "Install Nuvio app"}
        </span>
      </button>
    );
  }

  if (variant === "header-icon") {
    if (isInstalled) return null;
    return (
      <button
        type="button"
        onClick={handleClick}
        title={canPrompt ? "Install Nuvio app" : "Download / Install Nuvio"}
        aria-label="Install Nuvio app"
        className={cn(
          "hidden sm:inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors touch-manipulation",
          canPrompt
            ? "border-[#2383E2]/40 bg-[#1D2D3E] text-[#529CCA] hover:opacity-90"
            : "border-white/10 bg-[#242424] text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-[#EBEBEB]",
          className
        )}
      >
        <Download className="h-3 w-3 shrink-0" />
        <span className="hidden xl:inline">{installing ? "Installing..." : "Install"}</span>
      </button>
    );
  }

  if (variant === "sidebar") {
    if (isInstalled) return null;
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "mb-2 flex w-full items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#1C1C1C] px-2.5 py-2 text-left transition-colors hover:bg-[#262626] touch-manipulation",
          className
        )}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#1D2D3E] text-[#529CCA]">
          <Download className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold text-[#EBEBEB]">
            {installing ? "Installing Nuvio..." : "Install Nuvio App"}
          </p>
          <p className="truncate text-[10px] text-[#6E6E6E]">
            {canPrompt ? "1-tap install • Offline ready" : "Add to phone or desktop"}
          </p>
        </div>
      </button>
    );
  }

  // Default: "pill" (Landing navbar & Login header)
  const isDark = theme === "dark";
  if (isInstalled) {
    return (
      <span
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium",
          isDark
            ? "bg-[#1C3829] text-[#4DAB78]"
            : "bg-[#E6F4EC] text-[#1E7E4E]",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Installed</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Install Nuvio app"
      title="Install Nuvio on phone or desktop"
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-full border px-2 sm:px-3 text-[12px] font-medium transition-colors whitespace-nowrap touch-manipulation",
        canPrompt
          ? "border-[#2383E2]/40 bg-[#2383E2] text-white hover:bg-[#1B72C7]"
          : isDark
          ? "border-white/10 bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
          : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111] hover:bg-[#ECECE9]",
        className
      )}
    >
      <Download className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden sm:inline">
        {installing ? "Installing..." : label}
      </span>
    </button>
  );
}
