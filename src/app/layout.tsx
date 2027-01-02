import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { PWARegister } from "@/components/pwa/PWARegister";
import { PWAInstallProvider } from "@/components/pwa/PWAInstallProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#191919" },
  ],
};

export const metadata: Metadata = {
  title: "Nuvio — One workspace for your team and AI.",
  description:
    "Nuvio turns your team's knowledge into the context your AI is missing. Docs, databases, calendars, meetings, and Nuvio AI in one clean workspace.",
  applicationName: "Nuvio",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nuvio",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}>
      <body className="font-sans antialiased overflow-x-hidden">
        <PWAInstallProvider>
          {children}
          <PWARegister />
        </PWAInstallProvider>
      </body>
    </html>
  );
}
