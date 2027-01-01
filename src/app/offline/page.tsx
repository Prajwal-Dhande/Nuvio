import Link from "next/link";
import { WifiOff } from "lucide-react";
import { NuvioLogo } from "@/components/ui/NuvioLogo";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#191919] px-6 text-center text-[#EBEBEB]">
      <NuvioLogo size={44} className="mb-6 text-[#EBEBEB]" />
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#242424]">
        <WifiOff className="h-4 w-4 text-[#D99B43]" />
      </div>
      <h1 className="text-[24px] font-bold tracking-tight">You&apos;re offline</h1>
      <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-[#9B9A97]">
        Your local workspace pages, tasks, and notes stay saved on this device. Reconnect to sync fresh content.
      </p>
      <Link
        href="/workspace"
        className="mt-6 inline-flex h-9 items-center justify-center rounded-full bg-[#2383E2] px-5 text-[13px] font-medium text-white hover:bg-[#1B72C7] transition-colors"
      >
        Open cached workspace
      </Link>
    </main>
  );
}
