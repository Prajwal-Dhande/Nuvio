"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function PWARegister() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setOffline(!navigator.onLine);

    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration issues in unsupported/restricted environments
      });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed left-1/2 top-2 z-[120] flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#59442B] bg-[#3B2E1E] px-3 py-1 text-[11.5px] font-medium text-[#D99B43] shadow-lg">
      <WifiOff className="h-3 w-3" />
      <span>Offline mode — changes saved locally</span>
    </div>
  );
}
