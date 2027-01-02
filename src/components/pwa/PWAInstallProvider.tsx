"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CheckCircle2,
  Download,
  MonitorDown,
  MoreVertical,
  Share,
  Smartphone,
  Sparkles,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import { NuvioLogo } from "@/components/ui/NuvioLogo";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PWAInstallContextValue {
  isInstalled: boolean;
  canPrompt: boolean;
  isIOS: boolean;
  installing: boolean;
  triggerInstall: (preferredTheme?: "light" | "dark") => Promise<void>;
  openGuide: (preferredTheme?: "light" | "dark") => void;
  closeGuide: () => void;
}

const PWAInstallContext = createContext<PWAInstallContextValue>({
  isInstalled: false,
  canPrompt: false,
  isIOS: false,
  installing: false,
  triggerInstall: async () => {},
  openGuide: () => {},
  closeGuide: () => {},
});

export function usePWAInstall() {
  return useContext(PWAInstallContext);
}

function detectCurrentTheme(preferred?: "light" | "dark"): "light" | "dark" {
  if (preferred) return preferred;
  if (typeof document === "undefined") return "dark";
  const wsEl = document.querySelector("[data-ws-theme]");
  if (wsEl) {
    return wsEl.getAttribute("data-ws-theme") === "light" ? "light" : "dark";
  }
  try {
    const saved = window.localStorage.getItem("nuvio-landing-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

export function PWAInstallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [modalTheme, setModalTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const checkInstalled = () => {
      const standaloneMedia =
        window.matchMedia?.("(display-mode: standalone)").matches ?? false;
      const iosStandalone = Boolean(
        (navigator as unknown as { standalone?: boolean }).standalone
      );
      setIsInstalled(standaloneMedia || iosStandalone);
    };

    checkInstalled();
    setIsIOS(
      /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
        !(window as unknown as { MSStream?: unknown }).MSStream
    );

    const media = window.matchMedia?.("(display-mode: standalone)");
    const onMediaChange = () => checkInstalled();
    media?.addEventListener?.("change", onMediaChange);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setGuideOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      media?.removeEventListener?.("change", onMediaChange);
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const openGuide = useCallback((preferredTheme?: "light" | "dark") => {
    setModalTheme(detectCurrentTheme(preferredTheme));
    setGuideOpen(true);
  }, []);

  const closeGuide = useCallback(() => {
    setGuideOpen(false);
  }, []);

  const triggerInstall = useCallback(
    async (preferredTheme?: "light" | "dark") => {
      setModalTheme(detectCurrentTheme(preferredTheme));
      if (isInstalled) {
        setGuideOpen(true);
        return;
      }

      if (deferredPrompt) {
        setInstalling(true);
        try {
          await deferredPrompt.prompt();
          const choice = await deferredPrompt.userChoice;
          if (choice.outcome === "accepted") {
            setIsInstalled(true);
            setDeferredPrompt(null);
            setGuideOpen(false);
          } else {
            // Keep guide available if user wants to install later
            setDeferredPrompt(null);
          }
        } catch {
          setGuideOpen(true);
        } finally {
          setInstalling(false);
        }
        return;
      }

      setGuideOpen(true);
    },
    [deferredPrompt, isInstalled]
  );

  const isDark = modalTheme === "dark";

  return (
    <PWAInstallContext.Provider
      value={{
        isInstalled,
        canPrompt: Boolean(deferredPrompt),
        isIOS,
        installing,
        triggerInstall,
        openGuide,
        closeGuide,
      }}
    >
      {children}

      {guideOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          onClick={closeGuide}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Nuvio App"
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "w-full max-w-[420px] rounded-t-2xl border p-5 shadow-2xl sm:rounded-2xl sm:p-6",
              isDark
                ? "border-white/10 bg-[#202020] text-[#EBEBEB]"
                : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111]"
            )}
            style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
          >
            {/* Mobile drag handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#6E6E6E]/35 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
                    isDark
                      ? "border-white/10 bg-[#191919]"
                      : "border-[#E6E6E4] bg-[#F7F7F5]"
                  )}
                >
                  <NuvioLogo size={24} />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold tracking-tight">
                    Install Nuvio
                  </h2>
                  <p
                    className={cn(
                      "text-[12px]",
                      isDark ? "text-[#9B9A97]" : "text-[#6B6B6B]"
                    )}
                  >
                    Fast mobile &amp; desktop web app (PWA)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeGuide}
                aria-label="Close install dialog"
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  isDark
                    ? "text-[#9B9A97] hover:bg-[#2F2F2F] hover:text-white"
                    : "text-[#6B6B6B] hover:bg-[#F3F3F0] hover:text-[#111111]"
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Value chips */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] font-medium">
              <div
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border py-2.5 px-2 text-center",
                  isDark
                    ? "border-white/[0.06] bg-[#191919] text-[#D4D4D4]"
                    : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111]"
                )}
              >
                <Zap className="h-3.5 w-3.5 text-[#529CCA]" />
                <span>Instant launch</span>
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border py-2.5 px-2 text-center",
                  isDark
                    ? "border-white/[0.06] bg-[#191919] text-[#D4D4D4]"
                    : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111]"
                )}
              >
                <WifiOff className="h-3.5 w-3.5 text-[#4DAB78]" />
                <span>Offline ready</span>
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border py-2.5 px-2 text-center",
                  isDark
                    ? "border-white/[0.06] bg-[#191919] text-[#D4D4D4]"
                    : "border-[#E6E6E4] bg-[#F7F7F5] text-[#111111]"
                )}
              >
                <Smartphone className="h-3.5 w-3.5 text-[#A78BFA]" />
                <span>Full-screen</span>
              </div>
            </div>

            {isInstalled ? (
              <div
                className={cn(
                  "mt-4 flex items-center gap-2.5 rounded-xl border p-3.5 text-[12.5px] font-medium",
                  isDark
                    ? "border-[#28513B] bg-[#1C3829] text-[#4DAB78]"
                    : "border-[#BAE0CA] bg-[#E6F4EC] text-[#1E7E4E]"
                )}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Nuvio is already installed and running as a standalone app.
                </span>
              </div>
            ) : deferredPrompt ? (
              <button
                type="button"
                disabled={installing}
                onClick={() => triggerInstall(modalTheme)}
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2383E2] text-[13px] font-semibold text-white transition-colors hover:bg-[#1B72C7] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {installing ? "Opening installer..." : "Install Nuvio Now"}
              </button>
            ) : isIOS ? (
              <div
                className={cn(
                  "mt-4 space-y-2.5 rounded-xl border p-3.5 text-[12.5px]",
                  isDark
                    ? "border-white/[0.08] bg-[#191919]"
                    : "border-[#E6E6E4] bg-[#F7F7F5]"
                )}
              >
                <p className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-[#529CCA]" />
                  Install on iPhone or iPad (Safari)
                </p>
                <ol
                  className={cn(
                    "space-y-2 text-[12px] leading-snug",
                    isDark ? "text-[#C8C7C4]" : "text-[#4B4B4B]"
                  )}
                >
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2383E2] text-[10.5px] font-bold text-white">
                      1
                    </span>
                    <span>
                      Tap the <strong>Share</strong>{" "}
                      <Share className="inline h-3.5 w-3.5 align-text-bottom text-[#529CCA]" />{" "}
                      button in Safari&apos;s bottom bar.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2383E2] text-[10.5px] font-bold text-white">
                      2
                    </span>
                    <span>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2383E2] text-[10.5px] font-bold text-white">
                      3
                    </span>
                    <span>
                      Tap <strong>Add</strong> — Nuvio opens full-screen from your home screen.
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div
                className={cn(
                  "mt-4 space-y-2.5 rounded-xl border p-3.5 text-[12.5px]",
                  isDark
                    ? "border-white/[0.08] bg-[#191919]"
                    : "border-[#E6E6E4] bg-[#F7F7F5]"
                )}
              >
                <p className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <MonitorDown className="h-3.5 w-3.5 text-[#529CCA]" />
                  Install from your browser
                </p>
                <ul
                  className={cn(
                    "space-y-1.5 text-[12px] leading-snug",
                    isDark ? "text-[#C8C7C4]" : "text-[#4B4B4B]"
                  )}
                >
                  <li>
                    <strong>Android Chrome / Edge:</strong> Tap{" "}
                    <MoreVertical className="inline h-3 w-3 align-text-bottom" />{" "}
                    menu → <strong>Install app</strong> or{" "}
                    <strong>Add to Home screen</strong>.
                  </li>
                  <li>
                    <strong>Desktop Chrome / Edge:</strong> Click the install icon
                    in the right side of the address bar.
                  </li>
                  <li>
                    <strong>Mac Safari:</strong> File → <strong>Add to Dock</strong>.
                  </li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={closeGuide}
              className={cn(
                "mt-3.5 h-9 w-full rounded-lg border text-[12.5px] font-medium transition-colors",
                isDark
                  ? "border-white/10 bg-[#242424] text-[#EBEBEB] hover:bg-[#2F2F2F]"
                  : "border-[#E6E6E4] bg-[#FFFFFF] text-[#111111] hover:bg-[#F7F7F5]"
              )}
            >
              {isInstalled ? "Done" : "Got it"}
            </button>
          </div>
        </div>
      )}
    </PWAInstallContext.Provider>
  );
}
